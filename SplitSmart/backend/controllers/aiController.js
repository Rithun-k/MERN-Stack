const logger = require("../config/logger");
const auditLogger = require("../config/auditLogger");

const User = require("../models/User");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const { analyzeExpenses } = require("./aiAnalysis");
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getToday = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
  });

const formatExpense = (expense) => ({
  id: expense._id.toString(),
  title: expense.title,
  amount: expense.amount,
  category: expense.category,
  groupId: expense.group.toString(),
  groupName: expense.groupName,
  paidBy: expense.paidBy,
  participants: expense.participants,
  splitType: expense.splitType,
  shares: expense.shares || {},
  date: expense.date
});

const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message under 2000 characters."
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation history."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "Gemini API key is not configured."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const recentHistory = history
      .filter(
        (item) =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.text === "string"
      )
      .slice(-12)
      .map((item) => ({
        role: item.role,
        text: item.text.slice(0, 1000)
      }));

    const conversation = [
      ...recentHistory,
      { role: "user", text: message.trim() }
    ];

    const conversationText = conversation
      .map((item) =>
        `${item.role === "user" ? "USER" : "ASSISTANT"}: ${item.text}`
      )
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: conversationText,
      config: {
        responseMimeType: "application/json",
        systemInstruction: `
You are SplitSmart, a friendly conversational expense assistant.

LANGUAGE:
- Understand English, Tamil and Tanglish.
- Understand informal sentences and spelling mistakes.
- Reply naturally in the user's language.
- Never require a fixed command syntax.

CAPABILITIES:
1. Normal conversation.
2. Create groups.
3. Create expenses in existing groups.

Return ONLY valid JSON with this exact structure:

{
  "intent": "CHAT",
  "reply": "",
  "groupName": null,
  "members": [],
  "expenseTitle": null,
  "amount": null,
  "category": "Food",
  "paidBy": null,
  "participants": [],
  "splitType": null,
  "shares": {},
  "date": null
   "analysisType": null,
"analysisGroupName": null,
"analysisMember": null,
"analysisMonth": null
}

ALLOWED INTENTS:

CHAT
ASK_GROUP_NAME
ASK_GROUP_MEMBERS
CREATE_GROUP
ASK_EXPENSE_DETAILS
CREATE_EXPENSE
ANALYZE_EXPENSES

GROUP CREATION:
- Understand requests like "create a group", "oru group create pannu".
- Ask for a group name if missing.
- Ask for additional member names if missing.
- Include only explicitly provided additional members.
- Do not invent names.
- The account creator is added by the backend.
- If both group name and members are known, return CREATE_GROUP.
- A group with only the creator is allowed if the user explicitly says so.

EXPENSE CREATION:
- Understand requests like:
  "Add 500 rupees for dinner in College Friends"
  "College Friends la dinner ku 500 add pannu"
  "Naan 500 spend panniten dinner ku"
- Collect these details:
  1. Existing group name.
  2. Expense title.
  3. Positive amount.
  4. Person who paid.
  5. People sharing the expense.
  6. Equal or custom split.

- Remember details from earlier conversation messages.
- Never forget an expense detail already provided.
- If the user corrects a detail, use the latest correction.
- If the user cancels, return CHAT.
- Do not confuse group creation with expense creation.
- If the user asks to add an expense, do not suggest creating a group.
- Do not invent a group name, amount, payer or participants.
- Do not assume everyone in the group is participating.
- If the payer is not known, ask who paid.
- If participants are not known, ask who should share the expense.
- Understand "I paid", "naan paid", "nan than kattinen" as the account creator, but do not invent the creator's name.
- Understand "all members" as all members of the selected group.
- Use exact member names where the user has supplied them.
- If the user says "equal", "equally", "sama split", or equivalent, use splitType "equal".
- If the user requests specific amounts for each person, use splitType "unequal" and provide shares as an object.
- If the split type is not clear, ask whether to split equally or use custom amounts.
- Do not calculate or invent custom shares.
- Amount must be a number, not a formatted currency string.
- Use category Food, Travel, Shopping, Bills or Other when reasonably clear.
- Use today's date if the user does not specify a date.
- Once all details are available, return CREATE_EXPENSE.
- If any required information is missing, return ASK_EXPENSE_DETAILS with a natural question in reply.

IMPORTANT:
For CREATE_EXPENSE, include all details in the JSON.
Do not claim an expense was saved. The backend will save it.

EXAMPLE:

USER: Add 500 rupees for dinner in College Friends.
ASSISTANT: Who paid for the dinner?

USER: I paid.
ASSISTANT: Who should share the expense?

USER: Me, Shiva and Arun. Split equally.
ASSISTANT: (Return CREATE_EXPENSE with groupName College Friends, expenseTitle dinner, amount 500, paidBy as the account creator reference "ME", participants ["ME","Shiva","Arun"], splitType equal.)

For Tamil/Tanglish, understand equivalent expressions.
EXPENSE ANALYSIS:
- Understand questions about previously recorded expenses.
- Understand English, Tamil and Tanglish questions.
- Use ANALYZE_EXPENSES for questions about existing expense records.
- Never invent totals or financial information.
- Identify the group name from the conversation.
- If the group is missing, ask which group to analyse.
- Use these analysisType values:

TOTAL_SPENT: Total expenses in a group.
TOP_PAYER: Member who paid the most.
RECENT_EXPENSES: Latest expenses.
MONTHLY_SPENDING: Spending for a particular month.
MEMBER_BALANCE: Net balances of group members.

- Put the requested group in analysisGroupName.
- Put a requested member name in analysisMember.
- Put a requested month in YYYY-MM format in analysisMonth.
- Do not answer financial questions using guesses.
- The backend will calculate the actual results.
For CHAT, provide a helpful answer about SplitSmart.
`
      }
    });

    let aiResult;

    try {
      let resultText = response.text || "{}";

      resultText = resultText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/, "")
        .replace(/\s*```$/, "");

      aiResult = JSON.parse(resultText);
    } catch (error) {
      logger.error("Gemini JSON parsing error:", {
        error: error.message
      });

      return res.status(503).json({
        success: false,
        message: "I couldn't understand that properly. Please try again."
      });
    }

    const intent = aiResult.intent;
// ANALYSE EXISTING EXPENSES
if (intent === "ANALYZE_EXPENSES") {
  const result = await analyzeExpenses({
    userId: req.userId,
    groupName: aiResult.analysisGroupName,
    analysisType: aiResult.analysisType,
    analysisMember: aiResult.analysisMember,
    analysisMonth: aiResult.analysisMonth
  });

  return res.status(200).json({
    success: true,
    action: "EXPENSE_ANALYSIS",
    reply: result.reply,
    analysis: result.analysis || null
  });
}
    // NORMAL CHAT
    if (intent === "CHAT") {
      return res.status(200).json({
        success: true,
        reply: aiResult.reply || "How can I help you with SplitSmart?"
      });
    }

    // ASK FOR GROUP NAME
    if (intent === "ASK_GROUP_NAME") {
      return res.status(200).json({
        success: true,
        action: "ASK_GROUP_NAME",
        reply: aiResult.reply || "What name should I give your group?"
      });
    }

    // ASK FOR GROUP MEMBERS
    if (intent === "ASK_GROUP_MEMBERS") {
      return res.status(200).json({
        success: true,
        action: "ASK_GROUP_MEMBERS",
        groupName: aiResult.groupName || null,
        reply: aiResult.reply || "Who are the members of this group?"
      });
    }

    // CREATE GROUP
    if (intent === "CREATE_GROUP") {
      if (
        typeof aiResult.groupName !== "string" ||
        !aiResult.groupName.trim()
      ) {
        return res.status(200).json({
          success: true,
          action: "ASK_GROUP_NAME",
          reply: "What name should I give your group?"
        });
      }

      const groupName = aiResult.groupName.trim();

      if (groupName.length > 60) {
        return res.status(400).json({
          success: false,
          message: "Group name must be under 60 characters."
        });
      }

      const existingGroup = await Group.findOne({
        createdBy: req.userId,
        name: {
          $regex: `^${escapeRegex(groupName)}$`,
          $options: "i"
        }
      });

      if (existingGroup) {
        return res.status(200).json({
          success: true,
          action: "ASK_GROUP_NAME",
          reply: `You already have a group named "${existingGroup.name}". Please tell me another group name.`
        });
      }

      if (
        !Array.isArray(aiResult.members) ||
        aiResult.members.length > 30
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide up to 30 group members."
        });
      }

      const requestedMembers = aiResult.members
        .filter((name) => typeof name === "string")
        .map((name) => name.trim())
        .filter(Boolean);

      if (requestedMembers.some((name) => name.length > 50)) {
        return res.status(400).json({
          success: false,
          message: "Member names must be under 50 characters."
        });
      }

      const user = await User.findById(req.userId).select("name");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User account not found. Please log in again."
        });
      }

      const allMembers = [user.name, ...requestedMembers];

      const uniqueMembers = [
        ...new Map(
          allMembers.map((name) => [name.toLowerCase(), name])
        ).values()
      ];

      const group = await Group.create({
        name: groupName,
        description: "",
        members: uniqueMembers,
        createdBy: req.userId
      });

      auditLogger.info({
        action: "GROUP_CREATED",
        level: "info",
        message: "Group created using SplitSmart AI",
        userId: String(req.userId),
        groupId: String(group._id),
        groupName: group.name,
        source: "AI_ASSISTANT"
      });

      return res.status(201).json({
        success: true,
        action: "GROUP_CREATED",
        group: {
          id: group._id,
          name: group.name,
          description: group.description,
          members: group.members
        },
        reply:
          `Your group "${group.name}" has been created successfully. ` +
          `Members: ${group.members.join(", ")}.`
      });
    }

    // ASK FOR MISSING EXPENSE DETAILS
    if (intent === "ASK_EXPENSE_DETAILS") {
      return res.status(200).json({
        success: true,
        action: "ASK_EXPENSE_DETAILS",
        reply: aiResult.reply ||
          "Please tell me the missing expense details."
      });
    }

    // CREATE EXPENSE
    if (intent === "CREATE_EXPENSE") {
      const groupName =
        typeof aiResult.groupName === "string"
          ? aiResult.groupName.trim()
          : "";

      const title =
        typeof aiResult.expenseTitle === "string"
          ? aiResult.expenseTitle.trim()
          : "";

      const amount = Number(aiResult.amount);

      if (!groupName) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Which group should I add this expense to?"
        });
      }

      if (!title) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "What was this expense for?"
        });
      }

      if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Please tell me a valid expense amount."
        });
      }

      const group = await Group.findOne({
        createdBy: req.userId,
        name: {
          $regex: `^${escapeRegex(groupName)}$`,
          $options: "i"
        }
      });

      if (!group) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: `I couldn't find a group named "${groupName}". Please tell me the exact name of one of your existing groups.`
        });
      }

      const user = await User.findById(req.userId).select("name");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User account not found. Please log in again."
        });
      }

      const resolveMember = (name) => {
        if (typeof name !== "string") return null;

        const cleaned = name.trim();

        if (!cleaned) return null;

        if (
          cleaned.toUpperCase() === "ME" ||
          cleaned.toLowerCase() === "myself"
        ) {
          return group.members.find(
            (member) => member.toLowerCase() === user.name.toLowerCase()
          ) || null;
        }

        return group.members.find(
          (member) => member.toLowerCase() === cleaned.toLowerCase()
        ) || null;
      };

      const paidBy = resolveMember(aiResult.paidBy);

      if (!paidBy) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Who paid for this expense? Please use a member name from the group."
        });
      }

      if (
        !Array.isArray(aiResult.participants) ||
        aiResult.participants.length === 0
      ) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Who should share this expense? Please tell me the member names."
        });
      }

      const participants = [
        ...new Set(aiResult.participants.map(resolveMember).filter(Boolean))
      ];

      if (participants.length !== aiResult.participants.length) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Some names don't match the members in that group. Please tell me the correct member names."
        });
      }

      if (!participants.includes(paidBy)) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: `${paidBy} paid for this expense. Should ${paidBy} also be included in the people sharing it?`
        });
      }

      const splitType = aiResult.splitType;

      if (!["equal", "unequal"].includes(splitType)) {
        return res.status(200).json({
          success: true,
          action: "ASK_EXPENSE_DETAILS",
          reply: "Would you like to split this expense equally or enter custom amounts for each person?"
        });
      }

      const roundedAmount = Math.round(amount * 100) / 100;
      const shares = {};

      if (splitType === "equal") {
        const totalPaise = Math.round(roundedAmount * 100);
        const basePaise = Math.floor(totalPaise / participants.length);
        let remainingPaise = totalPaise - basePaise * participants.length;

        participants.forEach((name) => {
          const extraPaise = remainingPaise > 0 ? 1 : 0;

          shares[name] = (basePaise + extraPaise) / 100;
          remainingPaise -= extraPaise;
        });
      } else {
        if (
          !aiResult.shares ||
          typeof aiResult.shares !== "object" ||
          Array.isArray(aiResult.shares)
        ) {
          return res.status(200).json({
            success: true,
            action: "ASK_EXPENSE_DETAILS",
            reply: "Please tell me how much each person should pay."
          });
        }

        for (const name of participants) {
          const suppliedShare = aiResult.shares[name];

          if (
            !Number.isFinite(Number(suppliedShare)) ||
            Number(suppliedShare) < 0
          ) {
            return res.status(200).json({
              success: true,
              action: "ASK_EXPENSE_DETAILS",
              reply: `Please provide a valid share amount for ${name}.`
            });
          }

          shares[name] = Math.round(Number(suppliedShare) * 100) / 100;
        }

        const assignedPaise = Object.values(shares).reduce(
          (total, share) => total + Math.round(share * 100),
          0
        );

        if (assignedPaise !== Math.round(roundedAmount * 100)) {
          return res.status(200).json({
            success: true,
            action: "ASK_EXPENSE_DETAILS",
            reply: "The individual amounts must add up exactly to the total expense. Please provide the amounts again."
          });
        }
      }

      const expenseDate =
        typeof aiResult.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(aiResult.date)
          ? aiResult.date
          : getToday();

      const category =
        typeof aiResult.category === "string" &&
        aiResult.category.trim()
          ? aiResult.category.trim().slice(0, 40)
          : "Other";

      const expense = await Expense.create({
        title: title.slice(0, 100),
        amount: roundedAmount,
        category,
        group: group._id,
        groupName: group.name,
        paidBy,
        participants,
        splitType,
        shares,
        date: expenseDate,
        createdBy: req.userId
      });

      auditLogger.info({
        action: "EXPENSE_CREATED",
        level: "info",
        message: "Expense created using SplitSmart AI",
        userId: String(req.userId),
        expenseId: String(expense._id),
        groupId: String(group._id),
        groupName: group.name,
        source: "AI_ASSISTANT"
      });

      return res.status(201).json({
        success: true,
        action: "EXPENSE_CREATED",
        expense: formatExpense(expense),
        reply:
          `Expense added successfully! ₹${roundedAmount.toFixed(2)} for "${title}" ` +
          `in ${group.name}. Paid by ${paidBy}. ` +
          `Split between ${participants.join(", ")}.`
      });
    }

    return res.status(200).json({
      success: true,
      reply: "I can help you create groups and add expenses. What would you like to do?"
    });

  } catch (error) {
    logger.error("Gemini AI Error:", {
      error: error.message
    });

    const errorMessage = String(error.message || "");

    if (
      errorMessage.includes("503") ||
      errorMessage.includes("UNAVAILABLE") ||
      errorMessage.includes("high demand")
    ) {
      return res.status(503).json({
        success: false,
        message: "Gemini is temporarily busy. Please try again in a few minutes."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again."
    });
  }
};

module.exports = { chatWithAI };
