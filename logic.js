function createClinic(options) {
  const config = options || {};
  const limit = config.limit !== undefined ? config.limit : 20;
  const initialTokens = Array.isArray(config.tokens) ? config.tokens : [];

  const list = initialTokens.map(function (t) {
    return {
      token: t.token,
      name: t.name,
      phone: t.phone,
      status: t.status
    };
  });

  function getTokens() {
    return list.map(function (t) {
      return {
        token: t.token,
        name: t.name,
        phone: t.phone,
        status: t.status
      };
    });
  }

  function book(input) {
    const data = input || {};
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const phone = typeof data.phone === "string" ? data.phone.trim() : "";

    if (!name) {
      return { ok: false, error: "Patient name is required." };
    }
    if (!phone) {
      return { ok: false, error: "Phone number is required." };
    }

    const hasWaitingPhone = list.some(function (t) {
      return t.status === "waiting" && t.phone === phone;
    });
    if (hasWaitingPhone) {
      return { ok: false, error: "This phone number already has a waiting token." };
    }

    const nonCancelledCount = list.filter(function (t) {
      return t.status !== "cancelled";
    }).length;
    if (nonCancelledCount >= limit) {
      return { ok: false, error: "Daily limit of " + limit + " patients has been reached." };
    }

    const maxToken = list.reduce(function (max, t) {
      return t.token > max ? t.token : max;
    }, 0);
    const nextToken = maxToken + 1;

    list.push({
      token: nextToken,
      name: name,
      phone: phone,
      status: "waiting"
    });

    return { ok: true, token: nextToken };
  }

  function cancel(token) {
    const item = list.find(function (t) {
      return t.token === token;
    });
    if (!item) {
      return { ok: false, error: "Token " + token + " does not exist." };
    }
    if (item.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled." };
    }
    item.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    const waiting = list.filter(function (t) {
      return t.status === "waiting";
    });
    if (waiting.length === 0) {
      return { ok: false, error: "Nobody is waiting in the queue." };
    }

    const next = waiting.reduce(function (lowest, t) {
      return t.token < lowest.token ? t : lowest;
    }, waiting[0]);

    next.status = "called";
    return { ok: true, token: next.token };
  }

  function getEmptyMessage() {
    return list.length === 0 ? "No bookings yet." : "";
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    getEmptyMessage: getEmptyMessage,
    getTokens: getTokens
  };
}
