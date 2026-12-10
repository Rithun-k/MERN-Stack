
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPaise = (value) =>
  Math.round((Number(value) || 0) * 100);

const formatMoney = (paise) =>
  `₹${(paise / 100).toFixed(2)}`;

async function analyzeExpenses({
  userId,
  groupName,
  analysisType,
  analysisMember,
  analysisMonth
}) {
  if (typeof groupName !== "string" || !groupName.trim()) {
    return {
      reply: "Which group should I analyse? Please tell me its name."
    };
  }

  const group = await Group.findOne({
    createdBy: userId,
    name: {
      $regex: `^${escapeRegex(groupName.trim())}$`,
      $options: "i"
    }
  });

  if (!group) {
    return {
      reply: `I couldn't find a group named "${groupName}". Please check the group name.`
    };
  }

  const [expenses, settlements] = await Promise.all([
    Expense.find({
      createdBy: userId,
      group: group._id
    }).sort({ createdAt: -1 }),

    Settlement.find({
      createdBy: userId,
      group: group._id
    })
  ]);

  const totalPaise = expenses.reduce(
    (sum, expense) => sum + toPaise(expense.amount),
    0
  );

  const type = String(analysisType || "TOTAL_SPENT").toUpperCase();

  // TOTAL SPENDING
  if (type === "TOTAL_SPENT") {
    return {
      analysis: { total: totalPaise / 100 },
      reply:
        `Your group "${group.name}" has recorded ` +
        `${formatMoney(totalPaise)} in total expenses across ` +
        `${expenses.length} expense records.`
    };
  }

  // HIGHEST PAYER
  if (type === "TOP_PAYER") {
    const paidTotals = {};

    expenses.forEach((expense) => {
      paidTotals[expense.paidBy] =
        (paidTotals[expense.paidBy] || 0) + toPaise(expense.amount);
    });

    const ranking = Object.entries(paidTotals)
      .sort((a, b) => b[1] - a[1]);

    if (!ranking.length) {
      return { reply: `There are no expenses in ${group.name} yet.` };
    }

    return {
      analysis: {
        ranking: ranking.map(([name, amount]) => ({
          name,
          amount: amount / 100
        }))
      },
      reply:
        `${ranking[0][0]} has paid the most in ${group.name}, ` +
        `contributing ${formatMoney(ranking[0][1])}.`
    };
  }

  // RECENT EXPENSES
  if (type === "RECENT_EXPENSES") {
    const recent = expenses.slice(0, 5);

    if (!recent.length) {
      return { reply: `There are no expenses in ${group.name} yet.` };
    }

    const lines = recent.map((expense) =>
      `• ${expense.title}: ${formatMoney(toPaise(expense.amount))}, ` +
      `paid by ${expense.paidBy}, date ${expense.date}`
    );

    return {
      analysis: {
        expenses: recent.map((expense) => ({
          title: expense.title,
          amount: expense.amount,
          paidBy: expense.paidBy,
          date: expense.date
        }))
      },
      reply: `Here are the latest expenses in ${group.name}:\n${lines.join("\n")}`
    };
  }

  // MONTHLY SPENDING
  if (type === "MONTHLY_SPENDING") {
    const currentMonth = new Date()
      .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
      .slice(0, 7);

    const month =
      /^\d{4}-\d{2}$/.test(analysisMonth || "")
        ? analysisMonth
        : currentMonth;

    const monthlyExpenses = expenses.filter(
      (expense) => String(expense.date || "").startsWith(month)
    );

    const monthlyTotal = monthlyExpenses.reduce(
      (sum, expense) => sum + toPaise(expense.amount),
      0
    );

    return {
      analysis: {
        month,
        total: monthlyTotal / 100,
        count: monthlyExpenses.length
      },
      reply:
        `In ${month}, your group "${group.name}" spent ` +
        `${formatMoney(monthlyTotal)} across ${monthlyExpenses.length} expenses.`
    };
  }

  // MEMBER BALANCES
  if (type === "MEMBER_BALANCE") {
    const balances = {};

    group.members.forEach((member) => {
      balances[member] = 0;
    });

    expenses.forEach((expense) => {
      const amount = toPaise(expense.amount);
      const payer = expense.paidBy;

      if (balances[payer] === undefined) return;

      balances[payer] += amount;

      const participants = expense.participants || [];
      const shares = expense.shares || {};

      participants.forEach((member) => {
        if (balances[member] === undefined) return;

        let share = Number(shares[member]);

        if (!Number.isFinite(share)) {
          share = participants.length
            ? Number(expense.amount) / participants.length
            : 0;
        }

        balances[member] -= toPaise(share);
      });
    });

    // A settlement reduces the debtor's debt and the creditor's receivable.
    settlements.forEach((settlement) => {
      const amount = toPaise(settlement.amount);

      if (balances[settlement.from] !== undefined) {
        balances[settlement.from] += amount;
      }

      if (balances[settlement.to] !== undefined) {
        balances[settlement.to] -= amount;
      }
    });

    const member =
      typeof analysisMember === "string"
        ? group.members.find(
            (name) =>
              name.toLowerCase() === analysisMember.trim().toLowerCase()
          )
        : null;

    const entries = member
      ? [[member, balances[member]]]
      : Object.entries(balances);

    if (!entries.length) {
      return { reply: `No member balances are available in ${group.name}.` };
    }

    const lines = entries.map(([name, balance]) => {
      if (balance > 0) {
        return `• ${name} should receive ${formatMoney(balance)}`;
      }

      if (balance < 0) {
        return `• ${name} owes ${formatMoney(Math.abs(balance))}`;
      }

      return `• ${name} is settled up`;
    });

    return {
      analysis: {
        balances: Object.fromEntries(
          entries.map(([name, balance]) => [name, balance / 100])
        )
      },
      reply:
        `Here are the net balances in ${group.name} ` +
        `(including recorded settlements):\n${lines.join("\n")}`
    };
  }

  return {
    reply: "I can analyse total spending, highest payer, recent expenses, monthly spending and member balances."
  };
}

module.exports = { analyzeExpenses };
