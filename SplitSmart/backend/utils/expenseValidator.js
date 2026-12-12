
const getToday = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
  });

const normalizeName = (value) =>
  typeof value === "string"
    ? value.trim().replace(/\s+/g, " ").toLowerCase()
    : "";

const isValidDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
};

const validateExpenseData = ({
  title,
  amount,
  category,
  paidBy,
  participants,
  splitType,
  shares,
  date,
  group,
  userName
}) => {
  // VALIDATE TITLE
  if (typeof title !== "string" || !title.trim()) {
    return { error: "Expense name is required" };
  }

  if (title.trim().length > 100) {
    return {
      error: "Expense name must be under 100 characters"
    };
  }

  // VALIDATE AMOUNT
  if (
    typeof amount === "boolean" ||
    amount === null ||
    amount === undefined ||
    amount === ""
  ) {
    return { error: "Enter a valid expense amount" };
  }

  const numericAmount = Number(amount);

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    numericAmount > 100000000
  ) {
    return { error: "Enter a valid expense amount" };
  }

  const totalPaise = Math.round(numericAmount * 100);

  if (
    Math.abs(numericAmount * 100 - totalPaise) >
    0.000001
  ) {
    return {
      error: "Expense amount can have at most two decimal places"
    };
  }

  // VALIDATE GROUP
  if (
    !group ||
    !Array.isArray(group.members) ||
    group.members.length === 0
  ) {
    return { error: "Invalid group" };
  }

  // NORMALIZE GROUP MEMBERS
  const groupMembers = group.members
    .filter((member) => typeof member === "string")
    .map((member) => member.trim())
    .filter(Boolean);

  if (groupMembers.length !== group.members.length) {
    return { error: "Invalid group member details" };
  }

  const memberMap = new Map();

  for (const member of groupMembers) {
    const key = normalizeName(member);

    if (!key || memberMap.has(key)) {
      return {
        error: "Group contains duplicate or invalid member names"
      };
    }

    memberMap.set(key, member);
  }

  // RESOLVE MEMBER NAMES
  const resolveMember = (name) => {
    if (typeof name !== "string" || !name.trim()) {
      return null;
    }

    const cleaned = name.trim();

    // Resolve references to the logged-in user
    if (
      ["ME", "MYSELF", "I"].includes(cleaned.toUpperCase())
    ) {
      const currentUser = normalizeName(userName);

      return currentUser
        ? memberMap.get(currentUser) || null
        : null;
    }

    return memberMap.get(normalizeName(cleaned)) || null;
  };

  // VALIDATE PAYER
  const resolvedPayer = resolveMember(paidBy);

  if (!resolvedPayer) {
    return {
      error: "Payer must be a member of the selected group"
    };
  }

  // VALIDATE PARTICIPANTS
  if (
    !Array.isArray(participants) ||
    participants.length === 0 ||
    participants.length > groupMembers.length
  ) {
    return {
      error: "Please select valid expense participants"
    };
  }

  const resolvedParticipants = participants.map(resolveMember);

  if (resolvedParticipants.some((member) => !member)) {
    return {
      error: "All participants must belong to the selected group"
    };
  }

  const uniqueParticipants = new Set(
    resolvedParticipants.map(normalizeName)
  );

  if (uniqueParticipants.size !== resolvedParticipants.length) {
    return {
      error: "Duplicate participants are not allowed"
    };
  }

  // PAYER MUST PARTICIPATE
  if (
    !resolvedParticipants.some(
      (member) =>
        normalizeName(member) === normalizeName(resolvedPayer)
    )
  ) {
    return {
      error: "Payer must be included in participants"
    };
  }

  // VALIDATE SPLIT TYPE
  const finalSplitType = splitType || "equal";

  if (!["equal", "unequal"].includes(finalSplitType)) {
    return {
      error: "Split type must be equal or unequal"
    };
  }

  const finalShares = {};

  // EQUAL SPLIT
  if (finalSplitType === "equal") {
    const basePaise = Math.floor(
      totalPaise / resolvedParticipants.length
    );

    let remainingPaise =
      totalPaise -
      basePaise * resolvedParticipants.length;

    resolvedParticipants.forEach((member) => {
      const extraPaise = remainingPaise > 0 ? 1 : 0;

      finalShares[member] =
        (basePaise + extraPaise) / 100;

      remainingPaise -= extraPaise;
    });
  } else {
    // CUSTOM SPLIT
    if (
      !shares ||
      typeof shares !== "object" ||
      Array.isArray(shares)
    ) {
      return {
        error: "Please provide each participant's custom share"
      };
    }

    const normalizedShares = new Map();

    for (const [name, value] of Object.entries(shares)) {
      const member = resolveMember(name);

      if (!member) {
        return {
          error: `Invalid share member: ${name}`
        };
      }

      const key = normalizeName(member);

      if (normalizedShares.has(key)) {
        return {
          error: `Duplicate share entry for ${member}`
        };
      }

      if (
        typeof value === "boolean" ||
        value === "" ||
        value === null ||
        value === undefined
      ) {
        return {
          error: `Enter a valid share amount for ${member}`
        };
      }

      const numericShare = Number(value);

      if (
        !Number.isFinite(numericShare) ||
        numericShare < 0 ||
        Math.abs(
          numericShare * 100 -
          Math.round(numericShare * 100)
        ) > 0.000001
      ) {
        return {
          error: `Enter a valid share amount for ${member}`
        };
      }

      normalizedShares.set(
        key,
        Math.round(numericShare * 100)
      );
    }

    if (
      normalizedShares.size !== resolvedParticipants.length
    ) {
      return {
        error: "Please provide a custom share for every participant"
      };
    }

    let assignedPaise = 0;

    for (const member of resolvedParticipants) {
      const memberPaise = normalizedShares.get(
        normalizeName(member)
      );

      if (memberPaise === undefined) {
        return {
          error: `Missing custom share for ${member}`
        };
      }

      finalShares[member] = memberPaise / 100;
      assignedPaise += memberPaise;
    }

    if (assignedPaise !== totalPaise) {
      return {
        error:
          "Individual shares must add up exactly to the total expense"
      };
    }
  }

  // VALIDATE DATE
  const finalDate = date || getToday();

  if (!isValidDate(finalDate)) {
    return {
      error: "Please provide a valid date in YYYY-MM-DD format"
    };
  }

  // CATEGORY
  const finalCategory =
    typeof category === "string" && category.trim()
      ? category.trim().slice(0, 40)
      : "Food";

  // RETURN VALIDATED EXPENSE
  return {
    data: {
      title: title.trim(),
      amount: totalPaise / 100,
      category: finalCategory,
      paidBy: resolvedPayer,
      participants: resolvedParticipants,
      splitType: finalSplitType,
      shares: finalShares,
      date: finalDate
    }
  };
};

module.exports = { validateExpenseData };
