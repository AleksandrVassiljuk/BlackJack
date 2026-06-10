let dealerSum = 0;
let dealerAceCount = 0;

let deck;
let hidden;

let coins = localStorage.getItem("coins")
    ? parseInt(localStorage.getItem("coins"))
    : 10000000000000000;

let currentBet = 100;

let canHit = true;
let canDouble = true;

// split (lihtne)
let hands = [];

window.onload = function () {
    document.getElementById("coins").innerText = coins;

    buildDeck();
    shuffleDeck();
    startGame();

    document.getElementById("hit").addEventListener("click", hit);
    document.getElementById("stay").addEventListener("click", stay);
    document.getElementById("restart").addEventListener("click", restartGame);
    document.getElementById("double").addEventListener("click", doubleDown);
    document.getElementById("split").addEventListener("click", split);
    document.getElementById("allin").addEventListener("click", allIn);
};

/* ================= DECK ================= */
function buildDeck() {
    let values = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    let types = ["C","D","H","S"];
    deck = [];

    for (let t of types) {
        for (let v of values) {
            deck.push(v + "-" + t);
        }
    }
}

function shuffleDeck() {
    for (let i = 0; i < deck.length; i++) {
        let j = Math.floor(Math.random() * deck.length);
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

/* ================= START ================= */
function startGame() {
    dealerSum = 0;
    dealerAceCount = 0;

    document.getElementById("dealer-cards").innerHTML =
        '<img id="hidden" src="./cards/BACK.png">';
    document.getElementById("your-cards").innerHTML = "";

    hidden = deck.pop();

    dealerSum += getValue(hidden);
    dealerAceCount += checkAce(hidden);

    let card = deck.pop();
    dealerSum += getValue(card);
    dealerAceCount += checkAce(card);

    let img = document.createElement("img");
    img.src = "./cards/" + card + ".png";
    document.getElementById("dealer-cards").append(img);

    hands = [];

    let c1 = deck.pop();
    let c2 = deck.pop();

    hands.push([c1, c2]);

    renderHands();
}

/* ================= RENDER ================= */
function renderHands() {
    let area = document.getElementById("your-cards");
    area.innerHTML = "";

    for (let c of hands[0]) {
        let img = document.createElement("img");
        img.src = "./cards/" + c + ".png";
        area.appendChild(img);
    }
}

/* ================= HIT ================= */
function hit() {
    if (!canHit) return;

    let card = deck.pop();
    hands[0].push(card);

    renderHands();

    if (getHandValue(hands[0]) > 21) {
        canHit = false;
    }
}

/* ================= DOUBLE ================= */
function doubleDown() {
    if (coins < currentBet) return;

    coins -= currentBet;
    currentBet *= 2;

    let card = deck.pop();
    hands[0].push(card);

    renderHands();

    stay(true);
}

/* ================= ALL IN ================= */
function allIn() {
    currentBet = coins;
    document.getElementById("results").innerText =
        "ALL IN! Bet = " + currentBet;
}

/* ================= SPLIT (basic safe) ================= */
function split() {
    if (hands[0].length !== 2) return;

    let c1 = hands[0][0];
    let c2 = hands[0][1];

    if (c1.split("-")[0] !== c2.split("-")[0]) return;

    if (coins < currentBet) return;

    coins -= currentBet;

    hands = [
        [c1, deck.pop()],
        [c2, deck.pop()]
    ];

    renderHands();
}

/* ================= STAY ================= */
function stay(isDouble = false) {
    canHit = false;

    document.getElementById("hidden").src =
        "./cards/" + hidden + ".png";

    while (dealerSum < 17) {
        let card = deck.pop();

        dealerSum += getValue(card);
        dealerAceCount += checkAce(card);

        let img = document.createElement("img");
        img.src = "./cards/" + card + ".png";
        document.getElementById("dealer-cards").append(img);
    }

    dealerSum = reduceAce(dealerSum, dealerAceCount);

    let playerSum = getHandValue(hands[0]);

    let message = "";

    let blackjack = playerSum === 21 && hands[0].length === 2;

    if (blackjack) {
        message = "BLACKJACK! +300";
        coins += currentBet * 3;
    }
    else if (playerSum > 21) {
        message = "LOSE";
        coins -= currentBet;
    }
    else if (dealerSum > 21 || playerSum > dealerSum) {
        message = "WIN";
        coins += currentBet;
    }
    else if (playerSum < dealerSum) {
        message = "LOSE";
        coins -= currentBet;
    }
    else {
        message = "TIE";
    }

    if (coins < 0) coins = 0;

    localStorage.setItem("coins", coins);

    document.getElementById("coins").innerText = coins;
    document.getElementById("dealer-sum").innerText = dealerSum;
    document.getElementById("your-sum").innerText = playerSum;
    document.getElementById("results").innerText = message;
}

/* ================= UTIL ================= */
function getValue(card) {
    let v = card.split("-")[0];
    if (isNaN(v)) return v === "A" ? 11 : 10;
    return parseInt(v);
}

function checkAce(card) {
    return card[0] === "A" ? 1 : 0;
}

function reduceAce(sum, ace) {
    while (sum > 21 && ace > 0) {
        sum -= 10;
        ace--;
    }
    return sum;
}

function getHandValue(hand) {
    let sum = 0;
    let ace = 0;

    for (let c of hand) {
        sum += getValue(c);
        if (c[0] === "A") ace++;
    }

    return reduceAce(sum, ace);
}

/* ================= RESTART ================= */
function restartGame() {
    location.reload();
}