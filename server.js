const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const BOARD_TEMPLATE = [
  { id: 0, name: "СТАРТ", type: "start" },
  { id: 1, name: "Люлин", type: "prop", group: "brown", price: 60, buildCost: 50, baseRent: 2, rents: [10, 30, 90, 160, 250], color: "#8B4513" },
  { id: 2, name: "Квартални истории", type: "chest" },
  { id: 3, name: "Надежда", type: "prop", group: "brown", price: 60, buildCost: 50, baseRent: 4, rents: [20, 60, 180, 320, 450], color: "#8B4513" },
  { id: 4, name: "Подоходен данък", type: "tax", amount: 200 },
  { id: 5, name: "Дилър на трева", icon: "🌿", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 6, name: "Младост 1", type: "prop", group: "lightblue", price: 100, buildCost: 50, baseRent: 6, rents: [30, 90, 270, 400, 550], color: "#00a8ff" },
  { id: 7, name: "Уличен късмет", type: "chance" },
  { id: 8, name: "Младост 3", type: "prop", group: "lightblue", price: 100, buildCost: 50, baseRent: 6, rents: [30, 90, 270, 400, 550], color: "#00a8ff" },
  { id: 9, name: "Студентски град", type: "prop", group: "lightblue", price: 120, buildCost: 50, baseRent: 8, rents: [40, 100, 300, 450, 600], color: "#00a8ff" },
  { id: 10, name: "Затвор (Посещение)", type: "jail_visit" },
  { id: 11, name: "Красно село", type: "prop", group: "pink", price: 140, buildCost: 100, baseRent: 10, rents: [50, 150, 450, 625, 750], color: "#e84393" },
  { id: 12, name: "Нелегален ток", type: "utility", group: "utility", price: 150, color: "#7f8fa6" },
  { id: 13, name: "Хиподрума", type: "prop", group: "pink", price: 140, buildCost: 100, baseRent: 10, rents: [50, 150, 450, 625, 750], color: "#e84393" },
  { id: 14, name: "Белите брези", type: "prop", group: "pink", price: 160, buildCost: 100, baseRent: 12, rents: [60, 180, 500, 700, 900], color: "#e84393" },
  { id: 15, name: "Дилър на бело", icon: "❄️", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 16, name: "Гео Милев", type: "prop", group: "orange", price: 180, buildCost: 100, baseRent: 14, rents: [70, 200, 550, 750, 950], color: "#e67e22" },
  { id: 17, name: "Квартални истории", type: "chest" },
  { id: 18, name: "Редута", type: "prop", group: "orange", price: 180, buildCost: 100, baseRent: 14, rents: [70, 200, 550, 750, 950], color: "#e67e22" },
  { id: 19, name: "Изток", type: "prop", group: "orange", price: 200, buildCost: 100, baseRent: 16, rents: [80, 220, 600, 800, 1000], color: "#e67e22" },
  { id: 20, name: "Свърталището", type: "parking" },
  { id: 21, name: "Лозенец", type: "prop", group: "red", price: 220, buildCost: 150, baseRent: 18, rents: [90, 250, 700, 875, 1050], color: "#e74c3c" },
  { id: 22, name: "Уличен късмет", type: "chance" },
  { id: 23, name: "Яворов", type: "prop", group: "red", price: 220, buildCost: 150, baseRent: 18, rents: [90, 250, 700, 875, 1050], color: "#e74c3c" },
  { id: 24, name: "Иван Вазов", type: "prop", group: "red", price: 240, buildCost: 150, baseRent: 20, rents: [100, 300, 750, 925, 1100], color: "#e74c3c" },
  { id: 25, name: "Дилър на хапчета", icon: "💊", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 26, name: "Оборище", type: "prop", group: "yellow", price: 260, buildCost: 150, baseRent: 22, rents: [110, 330, 800, 975, 1150], color: "#f1c40f" },
  { id: 27, name: "Японски квартал", type: "prop", group: "yellow", price: 260, buildCost: 150, baseRent: 22, rents: [110, 330, 800, 975, 1150], color: "#f1c40f" },
  { id: 28, name: "Автомивката", type: "utility", group: "utility", price: 150, color: "#7f8fa6" },
  { id: 29, name: "Стрелбище", type: "prop", group: "yellow", price: 280, buildCost: 150, baseRent: 24, rents: [120, 360, 850, 1025, 1200], color: "#f1c40f" },
  { id: 30, name: "Полицейска акция", type: "go_to_jail" },
  { id: 31, name: "Бояна", type: "prop", group: "green", price: 300, buildCost: 200, baseRent: 26, rents: [130, 390, 900, 1100, 1275], color: "#27ae60" },
  { id: 32, name: "Драгалевци", type: "prop", group: "green", price: 300, buildCost: 200, baseRent: 26, rents: [130, 390, 900, 1100, 1275], color: "#27ae60" },
  { id: 33, name: "Квартални истории", type: "chest" },
  { id: 34, name: "Симеоново", type: "prop", group: "green", price: 320, buildCost: 200, baseRent: 28, rents: [150, 450, 1000, 1200, 1400], color: "#27ae60" },
  { id: 35, name: "Кварталният сюлейбос", icon: "👑", type: "railroad", group: "railroad", price: 200, color: "#34495e" },
  { id: 36, name: "Уличен късмет", type: "chance" },
  { id: 37, name: "Докторски паметник", type: "prop", group: "darkblue", price: 350, buildCost: 200, baseRent: 35, rents: [175, 500, 1100, 1300, 1500], color: "#2980b9" },
  { id: 38, name: "Такса „Спокойствие“", type: "tax", amount: 100 },
  { id: 39, name: "бул. Витоша", type: "prop", group: "darkblue", price: 400, buildCost: 200, baseRent: 50, rents: [200, 600, 1400, 1700, 2000], color: "#2980b9" }
];

const CHANCE_CARDS = [
  { text: "Курва ти взе 150€ и избяга. Нито услуга, нито ресто.", action: "money", amount: -150 },
  { text: "Поръча шампанско за цялото сепаре, за да впечатлиш една мацка. Тя си тръгна с бармана. −150€.", action: "money", amount: -150 },
  { text: "Купи Rolex от багажника на един Golf. Вече показва три часови зони едновременно. −100€.", action: "money", amount: -100 },
  { text: "Полицията нахлу в съседния апартамент. За пръв път се радваш, че съседът ти е по-голям идиот. 0€.", action: "money", amount: 0 },

  { text: "Ухапа те квартално куче. Даже кучетата вече ти искат данък спокойствие. −50€.", action: "money", amount: -50 },
  { text: "Клошар ти поиска пари за хляб. След пет минути го видя с по-скъпо уиски от твоето. −100€.", action: "money", amount: -100 },
  { text: "Таксиджията ти върна рестото два пъти. Явно и той е на нещо. +30€.", action: "money", amount: 30 },
  { text: "Съседът върна стария си дълг, след като те сънува с бухалка. +75€.", action: "money", amount: 75 },
  { text: "Паркира BMW-то върху тротоара, защото си специален. Общината не е на същото мнение. −40€.", action: "money", amount: -40 },
  { text: "Изпусна телефона в шахта, докато снимаше сторито „Живот на бос“. −80€.", action: "money", amount: -80 },
  { text: "Помогна на една баба с торбите. Даде ти 50€ и ти каза да си намериш честна работа. +50€.", action: "money", amount: 50 },
  { text: "Почерпи аверите с дюнери. Всички са милионери, докато не дойде сметката. −60€.", action: "money", amount: -60 },
  { text: "Върна портфейл на непознат. За разнообразие извърши нещо законно. +100€.", action: "money", amount: 100 },
  { text: "Вдигна купон до сутринта и поздрави патрулката с кючек. Отиваш в затвора.", action: "jail" },
  { text: "Обяви фалшивото си прераждане като почтен бизнесмен. Отиди на СТАРТ и вземи 200€.", action: "moveTo", target: 0, passStart: true },
  { text: "Върни се 3 полета назад. Забрави ключовете у любовницата, а жена ти вече звъни.", action: "moveBack", steps: 3 }
];

const CHEST_CARDS = [
  { text: "Баба ти прати 100€ за рождения ден. Даже тя не знае с какво се занимаваш.", action: "money", amount: 100 },
  { text: "Намери 200€ в старото си яке. Не помниш нито откъде са, нито чие е якето. +200€.", action: "money", amount: 200 },
  { text: "Адвокатът ти оправи кашата. За 50€ дори не попита какво има в багажника. −50€.", action: "money", amount: -50 },

  { text: "Банката ти преведе 150€ по погрешка. Най-накрая и тя да бъде спонсор на подземния свят. +150€.", action: "money", amount: 150 },
  { text: "Спука гума в дупка, по-голяма от досието ти. −70€.", action: "money", amount: -70 },
  { text: "Съседите ти събраха 40€ за купона. Само и само да го направиш в друг квартал. +40€.", action: "money", amount: 40 },
  { text: "Почерпи цялото заведение с кафе, мислейки, че сервитьорката флиртува. Тя просто си вършеше работата. −35€.", action: "money", amount: -35 },
  { text: "Продаде колелото си като „немски внос“. На рамката още пише Балкан. +90€.", action: "money", amount: 90 },
  { text: "Забрави портфейла в такси. Шофьорът внезапно спря да вдига телефона. −60€.", action: "money", amount: -60 },
  { text: "Спечели турнира по табла срещу пенсионерите. Вече си най-мразеният човек пред блока. +100€.", action: "money", amount: 100 },
  { text: "Домоуправителят ти поиска такса вход. Оказа се по-страшен рекетьор от теб. −50€.", action: "money", amount: -50 },
  { text: "Качи снимка с пачки и надпис „Няма кой да ме пипне“. Полицията хареса публикацията. Отиваш в затвора.", action: "jail" },
  { text: "Адвокатът намери процедурна грешка. Получаваш карта „Изход от затвора“. Не я губи на покер.", action: "jailCard" },
  { text: "Продаде дивана, на който спеше след всяка изневяра. Съседът не знае историята му. +80€.", action: "money", amount: 80 },
  { text: "Асансьорът се развали, докато качваше новата си любовница. Плащаш 45€ за ремонта. −45€.", action: "money", amount: -45 },
  { text: "Магазинерът ти върна 60€ депозит, защото за пръв път върна нещо навреме. +60€.", action: "money", amount: 60 }
];

const PIECE_CONFIG = [
  { piece: "🥷", label: "Бандита", color: "#e74c3c" },
  { piece: "🕶️", label: "Мутрата", color: "#3498db" },
  { piece: "💀", label: "Психото", color: "#2ecc71" },
  { piece: "👑", label: "Корона", color: "#f39c12" }
];

const rooms = {};
const roomDecks = new WeakMap();
function shuffledDeck(cards) {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function drawCard(room, type) {
  if (!roomDecks.has(room)) roomDecks.set(room, {chance: [], chest: []});
  const decks = roomDecks.get(room);
  if (!decks[type].length) decks[type] = shuffledDeck(type === 'chance' ? CHANCE_CARDS : CHEST_CARDS);
  return decks[type].pop();
}

function publicRoomState(room) {
  return {
    ...room,
    eliminated: (room.eliminated || []).map(({resumeToken, ...player}) => player),
    players: room.players.map(({ resumeToken, ...player }) => ({ ...player }))
  };
}

function initBoard() {
  return BOARD_TEMPLATE.map(t => ({
    ...t,
    owner: null,
    ownerColor: null,
    ownerPiece: null,
    ownerName: null,
    houses: 0,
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
  if (room.lastRoll?.playerId === player.id && room.lastRoll.path) room.lastRoll.path.push({pos:10, jump:true});
  player.pos = 10;
  player.inJail = true;
  player.jailTurns = 0;
  player.doublesCount = 0;
  player.hasRolled = true;
  player.pendingBuyDecision = false;
  room.logs.push(`⛓️ ${player.piece} ${player.name} отиде в затвора (поле 10)!`);
}

function payMoney(room, fromPlayer, toPlayer, amount, reason) {
  if (amount <= 0) return;
  fromPlayer.money -= amount;
  if (toPlayer) {
    toPlayer.money += amount;
    if (reason.startsWith("наем за ") && room.lastRoll) {
      (room.lastRoll.rentTransfers ||= []).push({from:fromPlayer.id,to:toPlayer.id,amount,reason});
    }
    room.logs.push(`💸 ${fromPlayer.piece} ${fromPlayer.name} плати ${amount}€ на ${toPlayer.piece} ${toPlayer.name} (${reason}).`);
  } else {
    room.logs.push(`🏦 ${fromPlayer.piece} ${fromPlayer.name} плати ${amount}€ (${reason}).`);
  }
  if (fromPlayer.money < 0) {
    room.logs.push(`⚠️ ${fromPlayer.piece} ${fromPlayer.name} е с отрицателен баланс (${fromPlayer.money}€)!`);
  }
}

function launchAuction(room, tile) {
  const activeBidders = room.players.filter(p => p.money >= 10).map(p => p.id);
  if (activeBidders.length === 0) {
    room.logs.push(`🔨 Никой няма достатъчно средства за търг на ${tile.name}. Имотът остава свободен.`);
    return;
  }

  room.auction = {
    tileId: tile.id,
    tileName: tile.name,
    tilePrice: tile.price,
    highestBid: 0,
    highestBidderId: null,
    highestBidderName: null,
    activeBidders: activeBidders
  };
  room.logs.push(`🔨 Започна търг за ${tile.name} (Базова цена: ${tile.price}€)!`);
}

function checkAuctionFinish(room) {
  const auc = room.auction;
  if (!auc) return;

  auc.activeBidders = auc.activeBidders.filter(id => {
    const p = room.players.find(pl => pl.id === id);
    if (!p) return false;
    if (id === auc.highestBidderId) return true;
    return p.money > auc.highestBid;
  });

  if (auc.highestBidderId && auc.activeBidders.length <= 1) {
    const winner = room.players.find(p => p.id === auc.highestBidderId);
    const tile = room.board[auc.tileId];
    if (winner && tile && winner.money >= auc.highestBid) {
      winner.money -= auc.highestBid;
      tile.owner = winner.id;
      tile.ownerColor = winner.color;
      tile.ownerPiece = winner.piece;
      tile.ownerName = winner.name;
      room.logs.push(`🏆 ${winner.piece} ${winner.name} спечели търга за ${tile.name} срещу ${auc.highestBid}€!`);
    }
    room.auction = null;
    return;
  }

  if (!auc.highestBidderId && auc.activeBidders.length === 0) {
    room.logs.push(`🔨 Търгът за ${auc.tileName} приключи без оферти.`);
    room.auction = null;
  }
}

function resolveTileLanding(room, player, diceTotal) {
  const tile = room.board[player.pos];
  player.pendingBuyDecision = false;

  if (tile.type === "go_to_jail") {
    sendToJail(room, player);
    return;
  }

  if (tile.type === "tax") {
    payMoney(room, player, null, tile.amount, tile.name);
    return;
  }

  if (tile.type === "chance" || tile.type === "chest") {
    const card = drawCard(room, tile.type);
    room.lastCard = {seq:room.rollSeq,title:tile.name,text:card.text,amount:card.action==='money'?card.amount:card.passStart?200:null,icon: /куче/i.test(card.text)?'🐕':/курва/i.test(card.text)?'💋':/баба/i.test(card.text)?'👵':/полици|затвора/i.test(card.text)?'🚔':/Rolex/i.test(card.text)?'⌚':/дискотек|парти/i.test(card.text)?'🍾':/такси/i.test(card.text)?'🚕':/адвокат/i.test(card.text)?'⚖️':/яке/i.test(card.text)?'🧥':card.action==='moveTo'?'🏁':card.action==='moveBack'?'🔙':card.amount<0?'💸':'💰'};
    room.logs.push(`🃏 [${tile.name}] ${player.piece} ${player.name}: ${card.text}`);

    if (card.action === "money") {
      if (card.amount >= 0) player.money += card.amount;
      else payMoney(room, player, null, Math.abs(card.amount), "карта");
    } else if (card.action === "jail") {
      sendToJail(room, player);
    } else if (card.action === "jailCard") {
      player.jailCards += 1;
    } else if (card.action === "moveBack") {
      if (room.lastRoll?.playerId === player.id && room.lastRoll.path) for(let i=1;i<=card.steps;i++) room.lastRoll.path.push({pos:(player.pos-i+40)%40});
      player.pos = (player.pos - card.steps + room.board.length) % room.board.length;
      resolveTileLanding(room, player, diceTotal);
    } else if (card.action === "moveTo") {
      if (card.passStart && card.target < player.pos) {
        player.money += 200;
        room.logs.push(`✨ ${player.piece} ${player.name} премина през СТАРТ (+200€).`);
      }
      if (room.lastRoll?.playerId === player.id && room.lastRoll.path) { const n=(card.target-player.pos+40)%40; for(let i=1;i<=n;i++) room.lastRoll.path.push({pos:(player.pos+i)%40}); }
      player.pos = card.target;
      resolveTileLanding(room, player, diceTotal);
    }
    return;
  }

  const isBuyable = ["prop", "railroad", "utility"].includes(tile.type);
  if (isBuyable && !tile.owner) {
    if (player.money >= tile.price) {
      player.pendingBuyDecision = true;
    } else {
      room.logs.push(`💬 ${player.piece} ${player.name} няма ${tile.price}€ за ${tile.name} – имотът отива директно на търг.`);
      launchAuction(room, tile);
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
  nextPlayer.pendingBuyDecision = false;
  room.pendingTrade = null;
  room.logs.push(`▶️ На ход е ${nextPlayer.piece} ${nextPlayer.name}.`);
}

io.on("connection", (socket) => {
  let lastReaction=0;
  socket.on('hoodReaction', emoji=>{const room=rooms[socket.roomId];if(!room||!room.players.some(p=>p.id===socket.id)||!['😂','🤡','💸','😎','😭','😡'].includes(emoji)||Date.now()-lastReaction<1800)return;lastReaction=Date.now();io.to(room.id).emit('hoodReaction',{playerId:socket.id,emoji});});
  socket.on("joinRoom", ({ roomId, playerName, selectedPiece, resumeToken }) => {
    if (socket.roomId && socket.roomId !== roomId) return socket.emit("errorMsg", "Първо напусни текущата стая.");
    const cleanRoom = (roomId || "").trim();
    const cleanName = (playerName || "").trim();
    const cleanToken = typeof resumeToken === "string" ? resumeToken : "";
    if (!cleanRoom || !cleanName) {
      socket.emit("errorMsg", "Въведи име и код на стая.");
      return;
    }

    if (!rooms[cleanRoom]) {
      rooms[cleanRoom] = {
        id: cleanRoom,
        players: [],
        eliminated: [],
        round: 0,
        turnIndex: 0,
        board: initBoard(),
        pendingTrade: null,
        auction: null,
        rollSeq: 0,
        lastRoll: null,
        logs: [`Стая ${cleanRoom} е създадена.`]
      };
    }

    const room = rooms[cleanRoom];
    const returningPlayer = cleanToken ? [...room.players, ...room.eliminated].find(p => p.resumeToken === cleanToken) : null;

    if (returningPlayer) {
      const oldId = returningPlayer.id;
      room.board.forEach(tile => { if (tile.owner === oldId) tile.owner = socket.id; });
      if (room.auction) {
        room.auction.activeBidders = room.auction.activeBidders.map(id => id === oldId ? socket.id : id);
        if (room.auction.highestBidderId === oldId) room.auction.highestBidderId = socket.id;
      }
      if (room.pendingTrade) {
        if (room.pendingTrade.fromId === oldId) room.pendingTrade.fromId = socket.id;
        if (room.pendingTrade.toId === oldId) room.pendingTrade.toId = socket.id;
      }
      returningPlayer.id = socket.id;
      returningPlayer.disconnected = false;
      returningPlayer.name = cleanName || returningPlayer.name;
      socket.join(cleanRoom);
      socket.roomId = cleanRoom;
      room.logs.push(`🔄 ${returningPlayer.piece} ${returningPlayer.name} се върна в играта.`);
      socket.emit("resumeSession", { roomId: cleanRoom, resumeToken: returningPlayer.resumeToken });
      io.to(cleanRoom).emit("updateState", publicRoomState(room));
      return;
    }

    if (room.winner || room.players.length + room.eliminated.length >= 4) {
      socket.emit("errorMsg", "Стаята е пълна (макс. 4 играчи).");
      return;
    }

    const usedPieces = new Set([...room.players, ...room.eliminated].map(p => p.piece));
    const requestedCfg = PIECE_CONFIG.find(cfg => cfg.piece === selectedPiece && !usedPieces.has(cfg.piece));
    const fallbackCfg = PIECE_CONFIG.find(cfg => !usedPieces.has(cfg.piece)) || PIECE_CONFIG[room.players.length % PIECE_CONFIG.length];
    const chosenCfg = requestedCfg || fallbackCfg;

    if (selectedPiece && !requestedCfg) {
      socket.emit("errorMsg", `Фигурката ${selectedPiece} вече е заета – получи ${chosenCfg.piece} (${chosenCfg.label}).`);
    }

    const player = {
      id: socket.id,
      resumeToken: cleanToken || crypto.randomBytes(24).toString("hex"),
      disconnected: false,
      name: cleanName,
      money: 2000,
      pos: 0,
      color: chosenCfg.color,
      piece: chosenCfg.piece,
      inJail: false,
      jailTurns: 0,
      jailCards: 0,
      hasRolled: false,
      doublesCount: 0,
      pendingBuyDecision: false,
      lastDice: [1, 1],
      diceTotal: 2
    };

    room.players.push(player);
    socket.join(cleanRoom);
    socket.roomId = cleanRoom;

    room.logs.push(`✅ ${player.piece} ${player.name} влезе в играта.`);
    socket.emit("resumeSession", { roomId: cleanRoom, resumeToken: player.resumeToken });
    io.to(cleanRoom).emit("updateState", publicRoomState(room));
  });

  socket.on("leaveRoom", () => {
    const room = rooms[socket.roomId];
    if (room) {
      const idx = room.players.findIndex(p => p.id === socket.id);
      const oldTurn = room.players[room.turnIndex]?.id;
      if (idx !== -1) {
        const p = room.players[idx];
        room.players.splice(idx, 1);
        room.board.forEach(t => { if(t.owner === p.id) Object.assign(t,{owner:null,ownerColor:null,ownerPiece:null,ownerName:null,houses:0,mortgaged:false}); });
        room.logs.push(`🚪 ${p.name} напусна стаята.`);
        if(room.pendingTrade && [room.pendingTrade.fromId,room.pendingTrade.toId].includes(p.id)) room.pendingTrade=null;
        if(room.auction) { if(room.auction.highestBidderId===p.id) room.auction=null; else checkAuctionFinish(room); }
        if(room.players.length) {
          room.turnIndex = oldTurn===p.id ? idx % room.players.length : Math.max(0,room.players.findIndex(x=>x.id===oldTurn));
          if(oldTurn===p.id) Object.assign(room.players[room.turnIndex],{hasRolled:false,doublesCount:0,pendingBuyDecision:false});
          if(room.players.length===1) room.winner=room.players[0].name;
        }
      }
      room.eliminated=room.eliminated.filter(p=>p.id!==socket.id);
      socket.leave(room.id);
      if(!room.players.length && !room.eliminated.length) delete rooms[room.id];
      else io.to(room.id).emit("updateState",publicRoomState(room));
    }
    socket.roomId=null;
    socket.emit("leftRoom");
  });
  socket.on("newGame", () => {
    const room=rooms[socket.roomId];
    if(!room || !room.winner || room.players[0]?.id!==socket.id) return;
    const roster=[...room.players,...room.eliminated];
    if(roster.length<2 || roster.some(p=>p.disconnected)) return socket.emit("errorMsg","За реванш са нужни поне двама свързани играчи.");
    room.players=roster.map(p=>({...p,money:2000,pos:0,inJail:false,jailTurns:0,jailCards:0,hasRolled:false,doublesCount:0,pendingBuyDecision:false,lastDice:[1,1],diceTotal:2}));
    Object.assign(room,{eliminated:[],board:initBoard(),turnIndex:0,pendingTrade:null,auction:null,rollSeq:0,lastRoll:null,lastCard:null,winner:null,round:room.round+1,logs:["🔄 Започна нова игра!"]});
    roomDecks.delete(room);
    io.to(room.id).emit("updateState",publicRoomState(room));
  });
  socket.on("useJailCard", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.inJail || player.jailCards <= 0) return;

    player.jailCards -= 1;
    player.inJail = false;
    player.jailTurns = 0;
    player.pos = 10;
    room.logs.push(`🔓 ${player.piece} ${player.name} използва карта „Изход от затвора“.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("payJailFine", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.inJail || player.money < 50) return;

    player.money -= 50;
    player.inJail = false;
    player.jailTurns = 0;
    player.pos = 10;
    room.logs.push(`💶 ${player.piece} ${player.name} плати 50€ глоба и излезе от затвора.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("rollDice", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.pendingTrade || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || player.hasRolled || player.pendingBuyDecision) return;

    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const total = d1 + d2;
    const isDouble = d1 === d2;

    room.rollSeq = (room.rollSeq || 0) + 1;
    player.lastDice = [d1, d2];
    player.diceTotal = total;
    room.lastRoll = {
      dice: [d1, d2], total, playerId: player.id,
      playerName: player.name, piece: player.piece, seq: room.rollSeq, from: player.pos, path: []
    };

    if (player.inJail) {
      player.pos = 10; // Гарантирано остава на поле 10 докато е в затвора
      if (isDouble) {
        player.inJail = false;
        player.jailTurns = 0;
        for(let i=1;i<=total;i++) room.lastRoll.path.push({pos:(10+i)%40});
        player.pos = (10 + total) % room.board.length;
        room.logs.push(`🎲 ${player.piece} ${player.name} хвърли чифт (${d1} + ${d2} = ${total}), излезе от затвора и отиде на ${room.board[player.pos].name}.`);
        resolveTileLanding(room, player, total);
        player.hasRolled = true;
      } else {
        player.jailTurns += 1;
        player.hasRolled = true;
        if (player.jailTurns >= 3) {
          player.money -= 50;
          player.inJail = false;
          player.jailTurns = 0;
          for(let i=1;i<=total;i++) room.lastRoll.path.push({pos:(10+i)%40});
        player.pos = (10 + total) % room.board.length;
          room.logs.push(`⏳ ${player.piece} ${player.name} излежа 3 хода, плати 50€ глоба и се придвижи с ${total} до ${room.board[player.pos].name}.`);
          resolveTileLanding(room, player, total);
        } else {
          room.logs.push(`⛓️ ${player.piece} ${player.name} хвърли ${d1} + ${d2} = ${total} (не е чифт) и остава в затвора (${player.jailTurns}/3) без местене.`);
        }
      }
      io.to(room.id).emit("updateState", publicRoomState(room));
      return;
    }

    if (isDouble) {
      player.doublesCount += 1;
      if (player.doublesCount >= 3) {
        room.logs.push(`🚨 ${player.piece} ${player.name} хвърли 3 поредни чифта (${d1} + ${d2} = ${total})!`);
        sendToJail(room, player);
        io.to(room.id).emit("updateState", publicRoomState(room));
        return;
      }
    } else {
      player.doublesCount = 0;
    }

    const oldPos = player.pos;
    for(let i=1;i<=total;i++) room.lastRoll.path.push({pos:(oldPos+i)%40});
    player.pos = (player.pos + total) % room.board.length;

    let msg = `🎲 ${player.piece} ${player.name} хвърли ${d1} + ${d2} = ${total}${isDouble ? " [ЧИФТ]" : ""} → ${room.board[player.pos].name}.`;
    if (player.pos < oldPos && room.board[player.pos].type !== "go_to_jail") {
      player.money += 200;
      msg += " (+200€ СТАРТ)";
    }
    room.logs.push(msg);

    resolveTileLanding(room, player, total);
    player.hasRolled = !(isDouble && !player.inJail);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("buyProperty", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.pendingBuyDecision) return;

    const tile = room.board[player.pos];
    const isBuyable = ["prop", "railroad", "utility"].includes(tile.type);
    if (!isBuyable || tile.owner || player.money < tile.price) return;

    player.money -= tile.price;
    tile.owner = player.id;
    tile.ownerColor = player.color;
    tile.ownerPiece = player.piece;
    tile.ownerName = player.name;
    player.pendingBuyDecision = false;
    room.logs.push(`🏠 ${player.piece} ${player.name} купи ${tile.name} за ${tile.price}€.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("declineProperty", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id || !player.pendingBuyDecision) return;

    const tile = room.board[player.pos];
    player.pendingBuyDecision = false;
    room.logs.push(`🚫 ${player.piece} ${player.name} отказа да купи ${tile.name}.`);
    launchAuction(room, tile);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("placeBid", (increment) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || !room.auction) return;
    const auc = room.auction;
    const player = room.players.find(p => p.id === socket.id);
    if (!player || !auc.activeBidders.includes(player.id)) return;

    const step = parseInt(increment, 10);
    if (![10, 50, 100].includes(step)) return;

    const newBid = auc.highestBid === 0 ? 10 : auc.highestBid + step;
    if (player.money < newBid) {
      socket.emit("errorMsg", `Нямаш ${newBid}€ за тази оферта.`);
      return;
    }

    auc.highestBid = newBid;
    auc.highestBidderId = player.id;
    auc.highestBidderName = `${player.piece} ${player.name}`;
    room.logs.push(`💰 ${player.piece} ${player.name} наддава ${newBid}€ за ${auc.tileName}.`);

    checkAuctionFinish(room);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("passAuction", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || !room.auction) return;
    const auc = room.auction;
    const player = room.players.find(p => p.id === socket.id);
    if (!player || !auc.activeBidders.includes(player.id)) return;
    if (auc.highestBidderId === player.id) return;

    auc.activeBidders = auc.activeBidders.filter(id => id !== player.id);
    room.logs.push(`🏳️ ${player.piece} ${player.name} се оттегли от търга.`);

    checkAuctionFinish(room);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("buildHouse", (tileId) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.auction) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    const tile = room.board[tileId];
    if (!tile || tile.type !== "prop" || tile.owner !== player.id || tile.mortgaged) return;
    if (!hasFullColorGroup(room.board, player.id, tile.group)) return;
    if (tile.houses >= 5 || player.money < tile.buildCost) return;

    const groupTiles = room.board.filter(t => t.group === tile.group);
    const minHouses = Math.min(...groupTiles.map(t => t.houses));
    if (tile.houses > minHouses) {
      socket.emit("errorMsg", "Строи равномерно: първо изравни къщите в групата.");
      return;
    }

    player.money -= tile.buildCost;
    tile.houses += 1;
    const label = tile.houses === 5 ? "ХОТЕЛ" : `къща (${tile.houses}/4)`;
    room.logs.push(`🏗️ ${player.piece} ${player.name} построи ${label} на ${tile.name} за ${tile.buildCost}€.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("sellHouse", (tileId) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    const tile = room.board[tileId];
    if (!tile || tile.type !== "prop" || tile.owner !== player.id || tile.houses <= 0) return;

    const groupTiles = room.board.filter(t => t.group === tile.group);
    const maxHouses = Math.max(...groupTiles.map(t => t.houses));
    if (tile.houses < maxHouses) {
      socket.emit("errorMsg", "Продавай равномерно от имотите с най-много сгради.");
      return;
    }

    const refund = Math.floor(tile.buildCost / 2);
    tile.houses -= 1;
    player.money += refund;
    room.logs.push(`🔨 ${player.piece} ${player.name} продаде сграда на ${tile.name} (+${refund}€).`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("toggleMortgage", (tileId) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room) return;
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
      room.logs.push(`📉 ${player.piece} ${player.name} ипотекира ${tile.name} за ${mortgageValue}€.`);
    } else {
      const redeemCost = Math.ceil(mortgageValue * 1.1);
      if (player.money < redeemCost) {
        socket.emit("errorMsg", `Нужни са ти ${redeemCost}€ за откупуване.`);
        return;
      }
      player.money -= redeemCost;
      tile.mortgaged = false;
      room.logs.push(`📈 ${player.piece} ${player.name} откупи ипотеката на ${tile.name} за ${redeemCost}€.`);
    }
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("proposeTrade", ({ toPlayerId, offeredTileId, requestedTileId, offeredCash, requestedCash }) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.pendingTrade || room.auction) return;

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
      fromName: `${fromPlayer.piece} ${fromPlayer.name}`,
      toId: toPlayer.id,
      toName: `${toPlayer.piece} ${toPlayer.name}`,
      offeredTileId: offeredTile ? offeredTile.id : null,
      offeredTileName: offeredTile ? offeredTile.name : null,
      requestedTileId: requestedTile ? requestedTile.id : null,
      requestedTileName: requestedTile ? requestedTile.name : null,
      offeredCash: cashOut,
      requestedCash: cashIn
    };

    room.logs.push(`🤝 ${fromPlayer.piece} ${fromPlayer.name} предложи сделка на ${toPlayer.piece} ${toPlayer.name}.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("respondTrade", (accept) => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || !room.pendingTrade) return;
    const trade = room.pendingTrade;
    if (trade.toId !== socket.id) return;

    const fromPlayer = room.players.find(p => p.id === trade.fromId);
    const toPlayer = room.players.find(p => p.id === trade.toId);
    room.pendingTrade = null;

    if (!accept) {
      room.logs.push(`❌ ${toPlayer ? toPlayer.name : "Играчът"} отказа сделката.`);
      io.to(room.id).emit("updateState", publicRoomState(room));
      return;
    }

    if (!fromPlayer || !toPlayer || fromPlayer.money < trade.offeredCash || toPlayer.money < trade.requestedCash) {
      room.logs.push(`⚠️ Сделката се провали – недостатъчно средства.`);
      io.to(room.id).emit("updateState", publicRoomState(room));
      return;
    }

    const tOff = trade.offeredTileId !== null ? room.board[trade.offeredTileId] : null;
    const tReq = trade.requestedTileId !== null ? room.board[trade.requestedTileId] : null;

    if ((tOff && tOff.owner !== fromPlayer.id) || (tReq && tReq.owner !== toPlayer.id)) {
      room.logs.push(`⚠️ Сделката се провали – промяна в собствеността.`);
      io.to(room.id).emit("updateState", publicRoomState(room));
      return;
    }

    fromPlayer.money = fromPlayer.money - trade.offeredCash + trade.requestedCash;
    toPlayer.money = toPlayer.money - trade.requestedCash + trade.offeredCash;

    if (tOff) {
      tOff.owner = toPlayer.id;
      tOff.ownerColor = toPlayer.color;
      tOff.ownerPiece = toPlayer.piece;
      tOff.ownerName = toPlayer.name;
    }
    if (tReq) {
      tReq.owner = fromPlayer.id;
      tReq.ownerColor = fromPlayer.color;
      tReq.ownerPiece = fromPlayer.piece;
      tReq.ownerName = fromPlayer.name;
    }

    room.logs.push(`✅ Сделката между ${fromPlayer.piece} ${fromPlayer.name} и ${toPlayer.piece} ${toPlayer.name} е приключена!`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("declareBankruptcy", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room) return;
    const idx = room.players.findIndex(p => p.id === socket.id);
    if (idx === -1) return;

    const bankruptPlayer = room.players[idx];
    room.board.forEach(tile => {
      if (tile.owner === bankruptPlayer.id) {
        tile.owner = null;
        tile.ownerColor = null;
        tile.ownerPiece = null;
        tile.ownerName = null;
        tile.houses = 0;
        tile.mortgaged = false;
      }
    });

    room.logs.push(`💀 ${bankruptPlayer.piece} ${bankruptPlayer.name} обяви фалит и напусна играта.`);
    room.players.splice(idx, 1);
    room.eliminated.push(bankruptPlayer);
    if (room.pendingTrade && [room.pendingTrade.fromId, room.pendingTrade.toId].includes(socket.id)) room.pendingTrade = null;

    if (room.auction) {
      room.auction.activeBidders = room.auction.activeBidders.filter(id => id !== bankruptPlayer.id);
      checkAuctionFinish(room);
    }

    if (room.players.length === 1) {
      room.winner=room.players[0].name;
      room.logs.push(`🏆 ${room.players[0].piece} ${room.players[0].name} печели играта!`);
      room.turnIndex = 0;
    } else if (room.players.length > 0) {
      room.turnIndex = room.turnIndex % room.players.length;
      room.players[room.turnIndex].hasRolled = false;
    } else {
      delete rooms[socket.roomId];
      return;
    }

    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("endTurn", () => {
    const room = rooms[socket.roomId];
    if (room?.winner || !room || room.pendingTrade || room.auction) return;
    const player = room.players[room.turnIndex];
    if (!player || player.id !== socket.id) return;
    if ((!player.hasRolled && !player.inJail) || player.pendingBuyDecision) return;
    if (player.money < 0) {
      socket.emit("errorMsg", "Не можеш да приключиш хода с отрицателен баланс.");
      return;
    }

    advanceTurn(room);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });

  socket.on("disconnect", () => {
    const room = rooms[socket.roomId];
    if (!room) return;
    const player = [...room.players, ...room.eliminated].find(p => p.id === socket.id);
    if (!player) return;

    player.disconnected = true;
    room.logs.push(`📡 ${player.piece} ${player.name} загуби връзка. Мястото и имотите му са запазени.`);
    io.to(room.id).emit("updateState", publicRoomState(room));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Сървърът работи на порт ${PORT}`));