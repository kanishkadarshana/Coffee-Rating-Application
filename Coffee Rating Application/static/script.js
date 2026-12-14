
document.addEventListener("DOMContentLoaded", function () {

    // =================================
    // KD TIME - SPLASH INTRO
    // =================================

    const splash = document.getElementById("splash-screen");
    const quote = document.getElementById("splash-quote");
    const skipButton = document.getElementById("skip-intro");
    const countdown = document.getElementById("splash-countdown");

    if (splash && quote && skipButton && countdown) {

        const quotes = [
            '"Coffee first, adulting later!" ☕',
            '"Life is short. Make it sweet and extra!" ✨',
            '"A little coffee, a lot of happiness!" 💗'
        ];

        let seconds = 0;
        let currentQuote = 0;
        let finished = false;

        function changeQuote() {
            quote.style.animation = "none";
            void quote.offsetWidth;
            quote.textContent = quotes[currentQuote];
            quote.style.animation = "quoteAppear 1s ease";
            currentQuote = (currentQuote + 1) % quotes.length;
        }

        function closeIntro() {
            if (finished) return;
            finished = true;
            splash.classList.add("splash-hidden");

            setTimeout(function () {
                splash.style.display = "none";
            }, 800);
        }

        changeQuote();

        const quoteTimer = setInterval(changeQuote, 5000);

        const introTimer = setInterval(function () {
            seconds++;

            countdown.textContent =
                "☕ You'll enter KD TIME in " + (4 - seconds) + " seconds...";

            if (seconds >= 3) {
                skipButton.style.display = "block";
            }

            if (seconds >= 3) {
                clearInterval(introTimer);
                clearInterval(quoteTimer);
                closeIntro();
            }
        }, 1000);

        skipButton.addEventListener("click", function () {
            clearInterval(introTimer);
            clearInterval(quoteTimer);
            closeIntro();
        });
    }

    // =================================
    // DARK MODE
    // =================================

    const themeButton = document.getElementById("theme-toggle");

    if (themeButton) {
        themeButton.addEventListener("click", function () {
            document.body.classList.toggle("dark-mode");
        });
    }

    // =================================
    // DAILY THOUGHT CHALLENGE
    // =================================

    const buttons = document.querySelectorAll(".thought-number");
    const result = document.getElementById("daily-thought-result");

    async function loadDailyThought() {
        try {
            const response = await fetch("/daily-thought");
            const data = await response.json();

            if (data.chosen) {
                result.textContent = "💖 " + data.thought;
                buttons.forEach(button => {
                    button.disabled = true;
                });
            }
        } catch (error) {
            result.textContent = "Unable to load today's thought.";
        }
    }

    buttons.forEach(function (button) {

        button.addEventListener("click", async function () {

            const number = Number(button.dataset.number);

            result.textContent = "☕ Brewing your special thought...";

            try {
                const response = await fetch("/daily-thought", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ number: number })
                });

                const data = await response.json();

                if (data.thought) {
                    result.textContent = "💖 " + data.thought;
                    buttons.forEach(item => {
                        item.disabled = true;
                    });
                } else {
                    result.textContent = data.error || "Please try again!";
                }

            } catch (error) {
                result.textContent = "Something went wrong. Please try again!";
            }

        });

    });

    loadDailyThought();
// =================================
// KD TIME - SPIN & WIN
// =================================

const spinButton = document.getElementById("spin-btn");
const coffeeWheel = document.getElementById("coffee-wheel");
const wheelResult = document.getElementById("wheel-result");

if (spinButton && coffeeWheel && wheelResult) {

    const rewards = [
        "☕ Congratulations! You won a Free Coffee!",
        "🍩 You won a Free Donut!",
        "💖 You earned 10 Coffee Points!",
        "🎉 Enjoy a 10% Discount!",
        "🍫 You won a Chocolate Treat!",
        "🥤 You won a Free Cold Coffee!",
        "✨ Better luck next time!",
        "🌸 You won a Surprise Gift!"
    ];

    let spinning = false;
    let rotation = 0;

    spinButton.addEventListener("click", function () {

        if (spinning) return;

        spinning = true;
        spinButton.disabled = true;

        wheelResult.textContent = "🎡 Spinning... Good luck!";

        const rewardIndex = Math.floor(Math.random() * rewards.length);

        rotation += 1800 + Math.floor(Math.random() * 360);

        coffeeWheel.style.transition = "transform 4s cubic-bezier(0.15, 0.65, 0.15, 1)";
        coffeeWheel.style.transform = `rotate(${rotation}deg)`;

        setTimeout(function () {

            wheelResult.textContent = rewards[rewardIndex];

            spinning = false;
            spinButton.disabled = false;

        }, 4100);

    });
}
});

// =================================
// KD TIME - COFFEE PERSONALITY
// =================================

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll("[data-personality]");
    const result = document.getElementById("personality-result");
    const shareButton = document.getElementById("share-personality");

    const personalities = {
        "Cappuccino": {
            emoji: "🥰☕",
            title: "The Sweet Soul!",
            description: "You are kind, caring and spread happiness everywhere!",
            drink: "Cappuccino"
        },
        "Espresso": {
            emoji: "⚡🔥",
            title: "The Powerhouse!",
            description: "You are confident, energetic and always ready for challenges!",
            drink: "Espresso"
        },
        "Mocha": {
            emoji: "🍫💖",
            title: "The Chocolate Dreamer!",
            description: "You are creative, sweet and full of imagination!",
            drink: "Mocha"
        },
        "Cold Coffee": {
            emoji: "🧊😎",
            title: "The Chill Master!",
            description: "You are relaxed, fun-loving and enjoy every moment!",
            drink: "Cold Coffee"
        }
    };

    let selectedPersonality = "";

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {

            selectedPersonality = button.dataset.personality;

            const personality = personalities[selectedPersonality];

            result.innerHTML = `
                <div style="font-size:55px;">${personality.emoji}</div>
                <h3>${personality.title}</h3>
                <p>${personality.description}</p>
                <h4>Your Coffee Soulmate: ${personality.drink} ☕</h4>
            `;

            shareButton.style.display = "inline-block";
        });
    });

    shareButton.addEventListener("click", async function () {

        const personality = personalities[selectedPersonality];

        const message = `My KD TIME Coffee Personality is ${personality.title}! ${personality.emoji}\nMy coffee soulmate is ${personality.drink}! ☕💖`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: "My KD TIME Personality",
                    text: message
                });
            } catch (error) {
                console.log("Sharing cancelled.");
            }
        } else {
            await navigator.clipboard.writeText(message);
            alert("Your personality result has been copied! 💗");
        }
    });

});

// =================================
// KD TIME - SPIN & WIN
// =================================

document.addEventListener("DOMContentLoaded", function () {

    const wheel = document.getElementById("coffee-wheel");
    const spinButton = document.getElementById("spin-btn");
    const result = document.getElementById("wheel-result");

    const prizes = [
        "🎉 You won 10% OFF!",
        "☕ Free Coffee Upgrade!",
        "🍪 Free Cookie Treat!",
        "💖 Better Luck Next Time!",
        "🥤  Buy 1 Get 1 Offer!",
        "✨ You won a Surprise Gift!"
    ];

    let rotation = 0;

    spinButton.addEventListener("click", function () {

        spinButton.disabled = true;
        result.textContent = "🎡 Spinning...";

        const randomPrize = prizes[Math.floor(Math.random() * prizes.length)];

        rotation += 1800 + Math.floor(Math.random() * 360);

        wheel.style.transition = "transform 3s ease-out";
        wheel.style.transform = `rotate(${rotation}deg)`;

        setTimeout(function () {
            result.textContent = randomPrize;
            spinButton.disabled = false;
        }, 3000);

    });

});


// =================================
// KD TIME - COFFEE BATTLE
// =================================

const battleButtons = document.querySelectorAll(".battle-btn");
const battleResult = document.getElementById("battle-result");

if (battleButtons.length > 0 && battleResult) {

    battleButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedCoffee = button.dataset.battle;

            const opponent = selectedCoffee === "Iced Latte"
                ? "Cold Coffee"
                : "Iced Latte";

            battleResult.innerHTML = `
                <h3>🏆 ${selectedCoffee} Wins!</h3>
                <p>☕ ${selectedCoffee} defeated ${opponent}!</p>
                <p>Thanks for voting! 💖</p>
                <button id="battle-again" class="main-btn">
                    Battle Again 🔄
                </button>
            `;

            battleButtons.forEach(function (btn) {
                btn.disabled = true;
            });

            document.getElementById("battle-again").addEventListener("click", function () {

                battleResult.textContent = "Let the battle begin!";

                battleButtons.forEach(function (btn) {
                    btn.disabled = false;
                });

            });

        });

    });

}

// =================================
// KD TIME - MOOD DETECTOR
// =================================

const moodButtons = document.querySelectorAll("[data-mood]");
const moodResult = document.getElementById("mood-result");

const moodCoffee = {
    "Sleepy": {
        emoji: "😴☕",
        coffee: "Strong Espresso",
        message: "Wake up and shine! You need a little energy boost!"
    },
    "Happy": {
        emoji: "🥳💖",
        coffee: "Caramel Frappuccino",
        message: "Keep smiling! Celebrate your happiness with something sweet!"
    },
    "Sad": {
        emoji: "🥺🍫",
        coffee: "Chocolate Mocha",
        message: "A warm chocolate coffee hug just for you!"
    },
    "Energetic": {
        emoji: "⚡🔥",
        coffee: "Double Espresso",
        message: "Your energy is unstoppable! Keep rocking!"
    },
    "Relaxed": {
        emoji: "🌸🧊",
        coffee: "Iced Latte",
        message: "Enjoy your peaceful moment with a refreshing coffee!"
    }
};

moodButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const mood = button.dataset.mood;
        const recommendation = moodCoffee[mood];

        moodResult.innerHTML = `
            <h3>${recommendation.emoji}</h3>
            <h3>Your Mood: ${mood}</h3>
            <h3>☕ Try: ${recommendation.coffee}</h3>
            <p>${recommendation.message}</p>
        `;

    });

});

// =================================
// KD TIME - CUSTOM COFFEE BUILDER
// =================================

const buildButton = document.getElementById("build-drink");
const customResult = document.getElementById("custom-drink-result");

if (buildButton && customResult) {

    buildButton.addEventListener("click", function () {

        const milk = document.getElementById("milk").value;
        const sugar = document.getElementById("sugar").value;
        const topping = document.getElementById("topping").value;
        const size = document.getElementById("size").value;

        const coffeeName = size + " " + topping + " Coffee";

        customResult.innerHTML = `
            <h3>🎉 Your Coffee Is Ready!</h3>
            <div style="font-size:55px;">☕</div>
            <h3>${coffeeName}</h3>
            <p>🥛 Milk: ${milk}</p>
            <p>🍬 Sugar: ${sugar}</p>
            <p>🍫 Topping: ${topping}</p>
            <p>📏 Size: ${size}</p>
            <p>Made with love at KD TIME! 💗</p>
        `;

    });

}


// =================================
// KD TIME - NAME YOUR COFFEE
// =================================

const nameCoffeeButton = document.getElementById("name-coffee-btn");
const coffeeNameInput = document.getElementById("coffee-name");
const namedCup = document.getElementById("named-cup");
const printedName = document.getElementById("printed-coffee-name");

if (nameCoffeeButton && coffeeNameInput && namedCup && printedName) {

    nameCoffeeButton.addEventListener("click", function () {

        const coffeeName = coffeeNameInput.value.trim();

        if (!coffeeName) {
            namedCup.textContent = "💗 Please enter your coffee name!";
            return;
        }

        printedName.textContent = coffeeName;

        namedCup.textContent =
            "✨ Your personalised KD TIME coffee cup is ready! 💗";

    });

}




// KD TIME - COFFEE MENU + VOTING + LEADERBOARD

document.addEventListener("DOMContentLoaded", function () {

    const coffeeList = document.getElementById("coffee-list");
    const leaderboard = document.getElementById("leaderboard-content");

    async function loadCoffees() {
        try {
            const response = await fetch("/items");
            if (!response.ok) throw new Error("Failed to load coffees");

            const coffees = await response.json();

            // Display coffee cards with voting buttons
            if (coffeeList) {
                coffeeList.innerHTML = "";

                coffees.forEach(function (coffee) {
                    const card = document.createElement("div");
                    card.className = "coffee-card";

                    card.innerHTML = `
                        <h3>${coffee.name}</h3>
                        <p>${coffee.votes} votes</p>
                        <button class="vote-btn" data-id="${coffee.id}">
                            Vote ❤️
                        </button>
                    `;

                    coffeeList.appendChild(card);
                });
            }

            // Display leaderboard
            if (leaderboard) {
                leaderboard.innerHTML = "";

                coffees.forEach(function (coffee, index) {
                    const row = document.createElement("div");
                    row.className = "leaderboard-item";

                    row.innerHTML = `
                        <span>${index + 1}. ${coffee.name}</span>
                        <strong>${coffee.votes} votes</strong>
                    `;

                    leaderboard.appendChild(row);
                });
            }

        } catch (error) {
            console.error("Coffee loading error:", error);
        }
    }

    // Handle voting
    if (coffeeList) {
        coffeeList.addEventListener("click", async function (event) {
            const button = event.target.closest(".vote-btn");

            if (!button) return;

            button.disabled = true;

            try {
                const id = button.dataset.id;

                const response = await fetch(`/items/${id}/vote`, {
                    method: "POST"
                });

                if (!response.ok) throw new Error("Voting failed");

                await loadCoffees();

            } catch (error) {
                alert("Unable to vote. Please try again.");
                button.disabled = false;
            }
        });
    }

    loadCoffees();
    setInterval(loadCoffees, 2000);

});

// CATCH THE COFFEE BEANS GAME

document.addEventListener("DOMContentLoaded", function () {

    const gameArea = document.getElementById("game-area");
    const basket = document.getElementById("coffee-basket");
    const startButton = document.getElementById("start-game");
    const scoreDisplay = document.getElementById("game-score");
    const livesDisplay = document.getElementById("game-lives");
    const message = document.getElementById("game-message");
    const leftButton = document.getElementById("move-left");
    const rightButton = document.getElementById("move-right");

    if (!gameArea || !basket || !startButton) return;

    let score = 0;
    let lives = 3;
    let basketPosition = 50;
    let gameRunning = false;
    let gameTimer;
    let spawnTimer;

    function moveBasket(direction) {
        if (!gameRunning) return;

        basketPosition += direction * 6;
        basketPosition = Math.max(5, Math.min(95, basketPosition));

        basket.style.left = basketPosition + "%";
    }

    leftButton.addEventListener("click", function () {
        moveBasket(-1);
    });

    rightButton.addEventListener("click", function () {
        moveBasket(1);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") moveBasket(-1);
        if (event.key === "ArrowRight") moveBasket(1);
    });

    function createBean() {
        if (!gameRunning) return;

        const bean = document.createElement("div");
        bean.className = "falling-bean";
        bean.textContent = "🫘";

        const maxLeft = gameArea.clientWidth - 35;
        bean.style.left = Math.random() * maxLeft + "px";
        bean.style.top = "0px";

        gameArea.appendChild(bean);
    }

    function updateGame() {
        const beans = document.querySelectorAll("#game-area .falling-bean");

        beans.forEach(function (bean) {

            let top = parseFloat(bean.style.top) || 0;
            top += 4;
            bean.style.top = top + "px";

            const beanLeft = bean.offsetLeft;
            const basketLeft = basket.offsetLeft;
            const basketRight = basketLeft + basket.offsetWidth;

            const caught =
                top + bean.offsetHeight >= basket.offsetTop &&
                beanLeft + bean.offsetWidth > basketLeft &&
                beanLeft < basketRight;

            if (caught) {
                score++;
                scoreDisplay.textContent = score;
                bean.remove();
            } else if (top > gameArea.clientHeight - bean.offsetHeight) {
                lives--;
                livesDisplay.textContent = lives;
                bean.remove();

                if (lives <= 0) {
                    endGame();
                }
            }
        });
    }

    function startGame() {
        clearInterval(gameTimer);
        clearInterval(spawnTimer);

        document.querySelectorAll("#game-area .falling-bean")
            .forEach(bean => bean.remove());

        score = 0;
        lives = 3;
        basketPosition = 50;
        gameRunning = true;

        scoreDisplay.textContent = score;
        livesDisplay.textContent = lives;
        basket.style.left = "50%";

        message.textContent = "Catch the beans! Good luck! ☕";
        startButton.textContent = "Restart Game 🔄";

        spawnTimer = setInterval(createBean, 900);
        gameTimer = setInterval(updateGame, 30);
    }

    function endGame() {
        gameRunning = false;

        clearInterval(gameTimer);
        clearInterval(spawnTimer);

        message.textContent = "Game Over! 🎮 Your final score: " + score;
        startButton.textContent = "Play Again ❤️";
    }

    startButton.addEventListener("click", startGame);

});


// KD TIME - CUSTOMER REVIEWS

document.addEventListener("DOMContentLoaded", function () {

    const nameInput = document.getElementById("review-name");
    const ratingInput = document.getElementById("review-rating");
    const messageInput = document.getElementById("review-message");
    const submitButton = document.getElementById("submit-review");
    console.log("Review button:", submitButton);
    const status = document.getElementById("review-status");
    const reviewsList = document.getElementById("reviews-list");

    if (!nameInput || !ratingInput || !messageInput ||
        !submitButton || !reviewsList) return;

    async function loadReviews() {
        try {
            const response = await fetch("/reviews");
            if (!response.ok) throw new Error("Unable to load reviews");

            const reviews = await response.json();
            reviewsList.innerHTML = "";

            if (reviews.length === 0) {
                reviewsList.textContent = "Be the first to share your coffee experience! ☕";
                return;
            }

            reviews.forEach(function (review) {
                const card = document.createElement("div");
                card.className = "review-card";

                const heading = document.createElement("h3");
                heading.textContent = review.name;

                const stars = document.createElement("div");
                stars.className = "review-stars";
                stars.textContent = "⭐".repeat(review.rating);

                const message = document.createElement("p");
                message.textContent = review.message;

                const date = document.createElement("small");
                date.textContent = review.created_at;

                card.append(heading, stars, message, date);
                reviewsList.appendChild(card);
            });

        } catch (error) {
            reviewsList.textContent = "Unable to load reviews.";
            console.error(error);
        }
    }

    submitButton.addEventListener("click", async function () {
        status.textContent = "Button clicked! Processing review...";
        

        const name = nameInput.value.trim();
        const rating = ratingInput.value;
        const message = messageInput.value.trim();

        if (!name || !message) {
            status.textContent = "Please fill in all fields! ❤️";
            return;
        }

        submitButton.disabled = true;

        try {
            console.log("Sending review to Flask...");
            const response = await fetch("/reviews", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    rating: rating,
                    message: message
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Unable to submit review");
            }

            status.textContent = "Thank you! Your review is saved! ☕";

            nameInput.value = "";
            messageInput.value = "";

            await loadReviews();

        } catch (error) {
            status.textContent = error.message;
        } finally {
            submitButton.disabled = false;
        }
    });

    loadReviews();

});


// KD TIME - COFFEE LOVER REWARDS

document.addEventListener("DOMContentLoaded", function () {

    const stampCard = document.getElementById("stamp-card");
    const collectButton = document.getElementById("collect-stamp");
    const rewardResult = document.getElementById("reward-result");

    if (!stampCard || !collectButton || !rewardResult) return;

    let stamps = Number(localStorage.getItem("kdCoffeeStamps")) || 0;
    let redeemed = Number(localStorage.getItem("kdCoffeeRedeemed")) || 0;

    const redeemButton = document.createElement("button");
    redeemButton.id = "redeem-coffee";
    redeemButton.className = "main-btn";
    redeemButton.textContent = "Redeem Free Coffee 🎁";
    redeemButton.style.display = "none";

    rewardResult.insertAdjacentElement("afterend", redeemButton);

    function updateStamps() {

        stampCard.innerHTML = "";

        for (let i = 1; i <= 5; i++) {
            const stamp = document.createElement("span");

            stamp.textContent = i <= stamps ? "☕" : "☆";
            stampCard.appendChild(stamp);
        }

        if (stamps === 5) {
            rewardResult.textContent =
                "🎉 Congratulations! Your FREE COFFEE is unlocked!";

            collectButton.disabled = true;
            collectButton.textContent = "All Stamps Collected!";

            redeemButton.style.display = "inline-block";

        } else {
            rewardResult.textContent =
                `☕ ${stamps}/5 stamps collected. Keep going!`;

            collectButton.disabled = false;
            collectButton.textContent = "Collect Stamp ⭐";

            redeemButton.style.display = "none";
        }
    }

    collectButton.addEventListener("click", function () {

        if (stamps < 5) {
            stamps++;
            localStorage.setItem("kdCoffeeStamps", stamps);
            updateStamps();
        }
    });

    redeemButton.addEventListener("click", function () {

        if (stamps === 5) {

            const confirmed = confirm(
                "Enjoy your FREE coffee! Start a new stamp card?"
            );

            if (!confirmed) return;

            redeemed++;
            stamps = 0;

            localStorage.setItem("kdCoffeeStamps", stamps);
            localStorage.setItem("kdCoffeeRedeemed", redeemed);

            rewardResult.textContent =
                "💖 Free coffee redeemed! Your new stamp card has started!";

            updateStamps();
        }
    });

    updateStamps();

});

// KD TIME - VIRTUAL CAFE INTERACTIONS

document.addEventListener("DOMContentLoaded", function () {

    const roomButtons = document.querySelectorAll(".cafe-room-btn");
    const roomResult = document.getElementById("room-result");

    const roomDetails = {
        "Cozy Corner": {
            emoji: "🛋️",
            title: "Your Cozy Corner",
            message: "Relax, take a deep breath and enjoy your favourite coffee. A perfect place for peaceful moments! ❤️"
        },

        "Coffee Counter": {
            emoji: "☕",
            title: "Welcome to the Coffee Counter!",
            message: "Freshly brewed happiness is waiting for you! Discover your favourite coffee and enjoy every sip."
        },

        "Garden Area": {
            emoji: "🌳",
            title: "Welcome to the Garden!",
            message: "Enjoy your coffee surrounded by greenery, fresh air and beautiful nature. 🌿"
        },

        "Dessert Table": {
            emoji: "🍰",
            title: "Sweet Treats Corner!",
            message: "Life is sweeter with desserts! Find your favourite treats and make your coffee time special. 💕"
        }
    };

    roomButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const roomName = button.dataset.room;
            const room = roomDetails[roomName];

            if (!room || !roomResult) return;

            roomResult.innerHTML = `
                <div class="room-emoji">${room.emoji}</div>
                <h3>${room.title}</h3>
                <p>${room.message}</p>
            `;

            roomButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

        });

    });

});
