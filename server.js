const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// 40 полета по часовниковата стрелка (0 = СТАРТ, 10 = Затвор/Посещение, 20 = Паркинг, 30 = Отиди в затвора)
const BOARD_TEMPLATE = [
  { id: 0, name: "СТАРТ", type: "start" },
  { id: 1, name: "Люлин", type: "prop", group: "brown", price: 60, buildCost: 50, baseRent: 2, rents: [10, 30, 90, 160, 250], color: "#8B4513" },
  { id: 2, name: "Обществен трезор", type: "chest" },
  { id: 3, name: "Надежда", type: "prop", group: "brown", price: 60, buildCost: 50, baseRent: 4, rents: [20, 60, 180, 320, 450], color: "#8B4513" },
  { id: 4, name: "Подоходен данък", type: "tax", amount: 200 },
  { id: 5, name: "Централна гара", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 6, name: "Младост 1", type: "prop", group: "lightblue", price: 100, buildCost: 50, baseRent: 6, rents: [30, 90, 270, 400, 550], color: "#00a8ff" },
  { id: 7, name: "Шанс", type: "chance" },
  { id: 8, name: "Младост 3", type: "prop", group: "lightblue", price: 100, buildCost: 50, baseRent: 6, rents: [30, 90, 270, 400, 550], color: "#00a8ff" },
  { id: 9, name: "Студентски град", type: "prop", group: "lightblue", price: 120, buildCost: 50, baseRent: 8, rents: [40, 100, 300, 450, 600], color: "#00a8ff" },
  { id: 10, name: "Затвор (Посещение)", type: "jail_visit" },
  { id: 11, name: "Красно село", type: "prop", group: "pink", price: 140, buildCost: 100, baseRent: 10, rents: [50, 150, 450, 625, 750], color: "#e84393" },
  { id: 12, name: "Електроразпределение", type: "utility", group: "utility", price: 150, color: "#7f8fa6" },
  { id: 13, name: "Хиподрума", type: "prop", group: "pink", price: 140, buildCost: 100, baseRent: 10, rents: [50, 150, 450, 625, 750], color: "#e84393" },
  { id: 14, name: "Белите брези", type: "prop", group: "pink", price: 160, buildCost: 100, baseRent: 12, rents: [60, 180, 500, 700, 900], color: "#e84393" },
  { id: 15, name: "Северна гара", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 16, name: "Гео Милев", type: "prop", group: "orange", price: 180, buildCost: 100, baseRent: 14, rents: [70, 200, 550, 750, 950], color: "#e67e22" },
  { id: 17, name: "Обществен трезор", type: "chest" },
  { id: 18, name: "Редута", type: "prop", group: "orange", price: 180, buildCost: 100, baseRent: 14, rents: [70, 200, 550, 750, 950], color: "#e67e22" },
  { id: 19, name: "Изток", type: "prop", group: "orange", price: 200, buildCost: 100, baseRent: 16, rents: [80, 220, 600, 800, 1000], color: "#e67e22" },
  { id: 20, name: "Безплатен паркинг", type: "parking" },
  { id: 21, name: "Лозенец", type: "prop", group: "red", price: 220, buildCost: 150, baseRent: 18, rents: [90, 250, 700, 875, 1050], color: "#e74c3c" },
  { id: 22, name: "Шанс", type: "chance" },
  { id: 23, name: "Яворов", type: "prop", group: "red", price: 220, buildCost: 150, baseRent: 18, rents: [90, 250, 700, 875, 1050], color: "#e74c3c" },
  { id: 24, name: "Иван Вазов", type: "prop", group: "red", price: 240, buildCost: 150, baseRent: 20, rents: [100, 300, 750, 925, 1100], color: "#e74c3c" },
  { id: 25, name: "Западна гара", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 26, name: "Оборище", type: "prop", group: "yellow", price: 260, buildCost: 150, baseRent: 22, rents: [110, 330, 800, 975, 1150], color: "#f1c40f" },
  { id: 27, name: "Японски квартал", type: "prop", group: "yellow", price: 260, buildCost: 150, baseRent: 22, rents: [110, 330, 800, 975, 1150], color: "#f1c40f" },
  { id: 28, name: "Водоснабдяване", type: "utility", group: "utility", price: 150, color: "#7f8fa6" },
  { id: 29, name: "Стрелбище", type: "prop", group: "yellow", price: 280, buildCost: 150, baseRent: 24, rents: [120, 360, 850, 1025, 1200], color: "#f1c40f" },
  { id: 30, name: "Отиди в затвора", type: "go_to_jail" },
  { id: 31, name: "Бояна", type: "prop", group: "green", price: 300, buildCost: 200, baseRent: 26, rents: [130, 390, 900, 1100, 1275], color: "#27ae60" },
  { id: 32, name: "Драгалевци", type: "prop", group: "green", price: 300, buildCost: 200, baseRent: 26, rents: [130, 390, 900, 1100, 1275], color: "#27ae60" },
  { id: 33, name: "Обществен трезор", type: "chest" },
  { id: 34, name: "Симеоново", type: "prop", group: "green", price: 320, buildCost: 200, baseRent: 28, rents: [150, 450, 1000, 1200, 1400], color: "#27ae60" },
  { id: 35, name: "Южна гара", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 36, name: "Шанс", type: "chance" },
  { id: 37, name: "Докторски паметник", type: "prop", group: "darkblue", price: 350, buildCost: 200, baseRent: 35, rents: [175, 500, 1100, 1300, 1500], color: "#2980b9" },
  { id: 38, name: "Данък Лукс", type: "tax", amount: 100 },
  { id: 39, name: "бул. Витоша", type: "prop", group: "darkblue", price: 400, buildCost: 200, baseRent: 50, rents: [200, 600, 1400, 1700, 2000], color: "#2980b9" }
];

const CHANCE_CARDS = [
  { text: "Придвижете се до СТАРТ и вземете 200€.", action: "moveTo", target: 0, passStart: true },
  { text: "Отидете в затвора директно. Не преминавате през СТАРТ.", action: "jail" },
  { text: "Банката ви изплаща дивидент от 50€.", action: "money", amount: 50 },
  { text: "Платете глоба за превишена скорост 15€.", action: "money", amount: -15 },
  { text: "Върнете се 3 полета назад.", action: "moveBack", steps: 3 },
  { text: "Получавате карта „Изход от затвора“.", action: "jailCard" }
];

const CHEST_CARDS = [
  { text: "Банкова грешка във ваша полза – получете 200€.", action: "money", amount: 200 },
  { text: "Лекарска такса – платете 50€.", action: "money", amount: -50 },
  { text: "Продажба на акции – получавате 45€.", action: "money", amount: 45 },
  { text: "Празничен бонус – получавате 100€.", action: "money", amount: 100 },
  { text: "Отидете в затвора директно.", action: "jail" },
  { text: "Получавате карта „Изход от затвора“.", action: "jailCard" }
];

const COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#9b59b6"];
const rooms = {};

function initBoard() {
  return BOARD_TEMPLATE.map(t => ({
    ...t,
    owner: null,
    ownerColor: null,
    houses: 0, // 0..4 къщи, 5 = хотел
    mortgaged: false
  }));
}

function hasFullColorGroup(board, playerId, group) {
  if (!group || group === "railroad" || group === "utility") return false;
  const groupTiles = board.filter(t => t.group === group);
  return groupTiles.length > 0 && groupTiles.every(t => t.owner === playerId);
}

function calculateRent(room, tile, diceTotal) {
  if (!tile.owner || tile.mortgaged) return 0;
  if (tile.type === "railroad") {
    const count = room.board.filter(t => t.type === "railroad" && t.owner === tile.owner && !t.mortgaged).length;
    return 25 * Math.pow(2, Math.max(0, count - 1));
  }
  if (tile.type === "utility") {
    const count = room.board.filter(t => t.type === "utility" && t.owner === tile.owner && !t.mortgaged).length;
    return (count === 2 ? 10 : 4) * diceTotal;
  }
  if (tile.houses > 0) {
    return tile.rents[tile.houses - 1];
  }
  const mono = hasFullColorGroup(room.board, tile.owner, tile.group);
  return mono ? tile.baseRent * 2 : tile.baseRent;
}

function sendToJail(room, player) {
  player.pos = 10;
  player.inJail = true;
  player.jailTurns = 0;
  player.doublesCount = 0;
  player.hasRolled = true;
  room.logs.push(`⛓️ ${player.name} отиде в затвора!`);
}

function payMoney(room, fromPlayer, toPlayer, amount, reason) {
  if (amount <= 0) return;
  fromPlayer.money -= amount;
  if (toPlayer) {
    toPlayer.money += amount;
    room.logs.push(`💸 ${fromPlayer.name} плати ${amount}€ на ${toPlayer.name} (${reason}).`);
  } else {
    room.logs.push(`🏦 ${fromPlayer.name} плати ${amount}€ (${reason}).`);
  }
  if (fromPlayer.money < 0) {
    room.logs.push(`⚠️ ${fromPlayer.name} е с отрицателен баланс (${fromPlayer.money}€)! Трябва да ипотекира, продаде сгради или да обяви фалит.`);
  }
}

function resolveTileLanding(room, player, diceTotal) {
  const tile = room.board[player.pos];

  if (tile.type === "go_to_jail") {
    sendToJail(room, player);
    return;
  }

  if (tile.type === "tax") {
    payMoney(room, player, null, tile.amount, tile.name);
    return;
  }

  if (tile.type === "chance" || tile.type === "chest") {
    const deck = tile.type === "chance" ? CHANCE_CARDS : CHEST_CARDS;
    const card = deck[Math.floor(Math.random() * deck.length)];
    room.logs.push(`🃏 [${tile.name}] ${player.name}: ${card.text}`);

    if (card.action === "money") {
      if (card.amount >= 0) {
        player.money += card.amount;
      } else {
        payMoney(room, player, null, Math.abs(card.amount), "карта");
      }
    } else if (card.action === "jail") {
      sendToJail(room, player);
    } else if (card.action === "jailCard") {
      player.jailCards += 1;
    } else if (card.action === "moveBack") {
      player.pos = (player.pos - card.steps + room.board.length) % room.board.length;
      resolveTileLanding(room, player, diceTotal);
    } else if (card.action === "moveTo") {
      if (card.passStart && card.target < player.pos) {
        player.money += 200;
        room.logs.push(`✨ ${player.name} премина през СТАРТ (+200€).`);
      }
      player.pos = card.target;
      resolveTileLanding(room, player, diceTotal);
    }
    return;
  }

  if (tile.owner && tile.owner !== player.id && !tile.mortgaged) {
    const owner = room.players.find(p => p.id === tile.owner);
    if (owner) {
      const rent = calculateRent(room, tile, diceTotal);
      payMoney(room, player, owner, rent, `наем за ${tile.name}`);
    }
  }
}

function advanceTurn(room) {
  if (room.players.length === 0) return;
  room.turnIndex = (room.turnIndex + 1) % room.players.length;
  const nextPlayer = room.players[room.turnIndex];
  nextPlayer.hasRolled = false;
  nextPlayer.doublesCount = 0;
  room.pendingTrade = null;
  room.logs.push(`▶️ На ход е ${nextPlayer.name}.`);
}

io.on("connection", (socket) => {
  socket.on("joinRoom", ({ roomId, playerName }) => {
    const cleanRoom = (roomId || "").trim();
    const cleanName = (playerName || "").trim();
    if (!cleanRoom || !cleanName) {
      socket.emit("errorMsg", "Въведи име и код на стая.");
      return;
    }

    if (!rooms[cleanRoom]) {
      rooms[cleanRoom] = {
        id: cleanRoom,
        players: [],
        turnIndex: 0,
        board: initBoard(),
        pendingTrade: null,
        logs: [`Стая ${cleanRoom} е създадена.`]
      };
    }

    const room = rooms[cleanRoom];
    if (room.players.length >= 4) {
      socket.emit("errorMsg", "Стаята е пълна (макс. 4 играчи).");
      return;
    }

    const player = {
      id: socket.id,
      name: cleanName,
      money: 1500,
      pos: 0,
      color: COLORS[room.players.length],
      inJail: false,
      jailTurns: 0,
      jailCards: 0,
      hasRolled: false,
      doublesCount: 0,
      lastDice: [1, 1]
    };

    room.players.push(player);
    socket.join(cleanRoom);
    socket.roomId = cleanRoom;

    room.logs.push(`✅ ${player.name} влезе в играта.`);
    io.to(cleanRoom).emit("updateState", room);
  });

  socket.on("useJailCard", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.inJail || player.jailCards <= 0) return;

    player.jailCards -= 1;
    player.inJail = false;
    player.jailTurns = 0;
    room.logs.push(`🔓 ${player.name} използва карта „Изход от затвора“.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("payJailFine", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.inJail || player.money < 50) return;

    player.money -= 50;
    player.inJail = false;
    player.jailTurns = 0;
    room.logs.push(`💶 ${player.name} плати 50€ глоба и излезе от затвора.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("rollDice", () => {
    const room = rooms[socket.roomId];
    if (!room || room.pendingTrade) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || player.hasRolled) return;

    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const total = d1 + d2;
    const isDouble = d1 === d2;
    player.lastDice = [d1, d2];

    if (player.inJail) {
      if (isDouble) {
        player.inJail = false;
        player.jailTurns = 0;
        room.logs.push(`🎲 ${player.name} хвърли чифт (${d1}+${d2}) и излезе от затвора!`);
        const oldPos = player.pos;
        player.pos = (player.pos + total) % room.board.length;
        if (player.pos < oldPos) {
          player.money += 200;
          room.logs.push(`✨ ${player.name} премина през СТАРТ (+200€).`);
        }
        room.logs.push(`📍 ${player.name} стъпи на ${room.board[player.pos].name}.`);
        resolveTileLanding(room, player, total);
        player.hasRolled = true;
      } else {
        player.jailTurns += 1;
        if (player.jailTurns >= 3) {
          player.money -= 50;
          player.inJail = false;
          player.jailTurns = 0;
          room.logs.push(`⏳ ${player.name} излежа 3 хода в затвора, плати 50€ глоба и се мести с ${total}.`);
          const oldPos = player.pos;
          player.pos = (player.pos + total) % room.board.length;
          if (player.pos < oldPos) {
            player.money += 200;
          }
          resolveTileLanding(room, player, total);
          player.hasRolled = true;
        } else {
          room.logs.push(`🎲 ${player.name} хвърли ${d1}+${d2} (не е чифт) и остава в затвора (${player.jailTurns}/3).`);
          player.hasRolled = true;
        }
      }
      io.to(room.id).emit("updateState", room);
      return;
    }

    if (isDouble) {
      player.doublesCount += 1;
      if (player.doublesCount >= 3) {
        room.logs.push(`🚨 ${player.name} хвърли 3 поредни чифта!`);
        sendToJail(room, player);
        io.to(room.id).emit("updateState", room);
        return;
      }
    } else {
      player.doublesCount = 0;
    }

    const oldPos = player.pos;
    player.pos = (player.pos + total) % room.board.length;

    let msg = `🎲 ${player.name} хвърли ${d1}+${d2} (${total})${isDouble ? " [ЧИФТ]" : ""} → ${room.board[player.pos].name}.`;
    if (player.pos < oldPos && room.board[player.pos].type !== "go_to_jail") {
      player.money += 200;
      msg += " (+200€ СТАРТ)";
    }
    room.logs.push(msg);

    resolveTileLanding(room, player, total);

    // При чифт (ако не е пратен в затвор), играчът може да хвърли пак
    player.hasRolled = !(isDouble && !player.inJail);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("buyProperty", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id) return;

    const tile = room.board[player.pos];
    const isBuyable = ["prop", "railroad", "utility"].includes(tile.type);
    if (!isBuyable || tile.owner || player.money < tile.price) return;

    player.money -= tile.price;
    tile.owner = player.id;
    tile.ownerColor = player.color;
    room.logs.push(`🏠 ${player.name} купи ${tile.name} за ${tile.price}€.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("buildHouse", (tileId) => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    const tile = room.board[tileId];
    if (!tile || tile.type !== "prop" || tile.owner !== player.id || tile.mortgaged) return;
    if (!hasFullColorGroup(room.board, player.id, tile.group)) return;
    if (tile.houses >= 5 || player.money < tile.buildCost) return;

    // Равномерно строителство: не може да строи над минимума в групата + 1
    const groupTiles = room.board.filter(t => t.group === tile.group);
    const minHouses = Math.min(...groupTiles.map(t => t.houses));
    if (tile.houses > minHouses) {
      socket.emit("errorMsg", "Строи равномерно: първо изравни къщите на всички имоти от този цвят.");
      return;
    }

    player.money -= tile.buildCost;
    tile.houses += 1;
    const label = tile.houses === 5 ? "ХОТЕЛ" : `къща (${tile.houses}/4)`;
    room.logs.push(`🏗️ ${player.name} построи ${label} на ${tile.name} за ${tile.buildCost}€.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("sellHouse", (tileId) => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    const tile = room.board[tileId];
    if (!tile || tile.type !== "prop" || tile.owner !== player.id || tile.houses <= 0) return;

    const groupTiles = room.board.filter(t => t.group === tile.group);
    const maxHouses = Math.max(...groupTiles.map(t => t.houses));
    if (tile.houses < maxHouses) {
      socket.emit("errorMsg", "Продавай равномерно от имотите с най-много сгради в групата.");
      return;
    }

    const refund = Math.floor(tile.buildCost / 2);
    tile.houses -= 1;
    player.money += refund;
    room.logs.push(`🔨 ${player.name} продаде сграда на ${tile.name} и получи ${refund}€.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("toggleMortgage", (tileId) => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    const tile = room.board[tileId];
    if (!tile || tile.owner !== player.id) return;

    const mortgageValue = Math.floor(tile.price / 2);
    if (!tile.mortgaged) {
      if (tile.houses > 0) {
        socket.emit("errorMsg", "Първо продай къщите/хотела на този имот.");
        return;
      }
      tile.mortgaged = true;
      player.money += mortgageValue;
      room.logs.push(`📉 ${player.name} ипотекира ${tile.name} за ${mortgageValue}€.`);
    } else {
      const redeemCost = Math.ceil(mortgageValue * 1.1);
      if (player.money < redeemCost) {
        socket.emit("errorMsg", `Нужни са ти ${redeemCost}€ за откупуване на ипотеката.`);
        return;
      }
      player.money -= redeemCost;
      tile.mortgaged = false;
      room.logs.push(`📈 ${player.name} откупи ипотеката на ${tile.name} за ${redeemCost}€.`);
    }
    io.to(room.id).emit("updateState", room);
  });

  // Търговия между играчи
  socket.on("proposeTrade", ({ toPlayerId, offeredTileId, requestedTileId, offeredCash, requestedCash }) => {
    const room = rooms[socket.roomId];
    if (!room || room.pendingTrade) return;

    const fromPlayer = room.players.find(p => p.id === socket.id);
    const toPlayer = room.players.find(p => p.id === toPlayerId);
    if (!fromPlayer || !toPlayer || fromPlayer.id === toPlayer.id) return;

    const cashOut = Math.max(0, parseInt(offeredCash || 0, 10));
    const cashIn = Math.max(0, parseInt(requestedCash || 0, 10));

    let offeredTile = null;
    if (offeredTileId !== "" && offeredTileId !== null && offeredTileId !== undefined) {
      offeredTile = room.board[Number(offeredTileId)];
      if (!offeredTile || offeredTile.owner !== fromPlayer.id || offeredTile.houses > 0) return;
    }

    let requestedTile = null;
    if (requestedTileId !== "" && requestedTileId !== null && requestedTileId !== undefined) {
      requestedTile = room.board[Number(requestedTileId)];
      if (!requestedTile || requestedTile.owner !== toPlayer.id || requestedTile.houses > 0) return;
    }

    if (!offeredTile && !requestedTile && cashOut === 0 && cashIn === 0) return;

    room.pendingTrade = {
      fromId: fromPlayer.id,
      fromName: fromPlayer.name,
      toId: toPlayer.id,
      toName: toPlayer.name,
      offeredTileId: offeredTile ? offeredTile.id : null,
      offeredTileName: offeredTile ? offeredTile.name : null,
      requestedTileId: requestedTile ? requestedTile.id : null,
      requestedTileName: requestedTile ? requestedTile.name : null,
      offeredCash: cashOut,
      requestedCash: cashIn
    };

    room.logs.push(`🤝 ${fromPlayer.name} предложи сделка на ${toPlayer.name}.`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("respondTrade", (accept) => {
    const room = rooms[socket.roomId];
    if (!room || !room.pendingTrade) return;
    const trade = room.pendingTrade;
    if (trade.toId !== socket.id) return;

    const fromPlayer = room.players.find(p => p.id === trade.fromId);
    const toPlayer = room.players.find(p => p.id === trade.toId);
    room.pendingTrade = null;

    if (!accept) {
      room.logs.push(`❌ ${toPlayer ? toPlayer.name : "Играчът"} отказа сделката.`);
      io.to(room.id).emit("updateState", room);
      return;
    }

    if (!fromPlayer || !toPlayer) {
      io.to(room.id).emit("updateState", room);
      return;
    }

    if (fromPlayer.money < trade.offeredCash || toPlayer.money < trade.requestedCash) {
      room.logs.push(`⚠️ Сделката се провали – недостатъчно средства.`);
      io.to(room.id).emit("updateState", room);
      return;
    }

    const tOff = trade.offeredTileId !== null ? room.board[trade.offeredTileId] : null;
    const tReq = trade.requestedTileId !== null ? room.board[trade.requestedTileId] : null;

    if ((tOff && tOff.owner !== fromPlayer.id) || (tReq && tReq.owner !== toPlayer.id)) {
      room.logs.push(`⚠️ Сделката се провали – промяна в собствеността.`);
      io.to(room.id).emit("updateState", room);
      return;
    }

    fromPlayer.money = fromPlayer.money - trade.offeredCash + trade.requestedCash;
    toPlayer.money = toPlayer.money - trade.requestedCash + trade.offeredCash;

    if (tOff) {
      tOff.owner = toPlayer.id;
      tOff.ownerColor = toPlayer.color;
    }
    if (tReq) {
      tReq.owner = fromPlayer.id;
      tReq.ownerColor = fromPlayer.color;
    }

    room.logs.push(`✅ Сделката между ${fromPlayer.name} и ${toPlayer.name} е приключена!`);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("declareBankruptcy", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const idx = room.players.findIndex(p => p.id === socket.id);
    if (idx === -1) return;

    const bankruptPlayer = room.players[idx];
    room.board.forEach(tile => {
      if (tile.owner === bankruptPlayer.id) {
        tile.owner = null;
        tile.ownerColor = null;
        tile.houses = 0;
        tile.mortgaged = false;
      }
    });

    room.logs.push(`💀 ${bankruptPlayer.name} обяви фалит и напусна играта.`);
    room.players.splice(idx, 1);

    if (room.players.length === 1) {
      room.logs.push(`🏆 ${room.players[0].name} печели играта!`);
      room.turnIndex = 0;
    } else if (room.players.length > 0) {
      room.turnIndex = room.turnIndex % room.players.length;
      room.players[room.turnIndex].hasRolled = false;
    } else {
      delete rooms[socket.roomId];
      return;
    }

    io.to(room.id).emit("updateState", room);
  });

  socket.on("endTurn", () => {
    const room = rooms[socket.roomId];
    if (!room || room.pendingTrade) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id) return;
    if (!player.hasRolled && !player.inJail) return;
    if (player.money < 0) {
      socket.emit("errorMsg", "Не можеш да приключиш хода с отрицателен баланс.");
      return;
    }

    advanceTurn(room);
    io.to(room.id).emit("updateState", room);
  });

  socket.on("disconnect", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const idx = room.players.findIndex(p => p.id === socket.id);
    if (idx !== -1) {
      const left = room.players[idx];
      room.board.forEach(tile => {
        if (tile.owner === left.id) {
          tile.owner = null;
          tile.ownerColor = null;
          tile.houses = 0;
          tile.mortgaged = false;
        }
      });
      room.players.splice(idx, 1);
      room.logs.push(`🚪 ${left.name} се разкачи.`);
      if (room.players.length > 0) {
        room.turnIndex = room.turnIndex % room.players.length;
        room.players[room.turnIndex].hasRolled = false;
        io.to(room.id).emit("updateState", room);
      } else {
        delete rooms[socket.roomId];
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Сървърът работи на порт ${PORT}`));