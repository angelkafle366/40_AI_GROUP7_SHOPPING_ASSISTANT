document.addEventListener("DOMContentLoaded", function () {

    // 1. PRODUCT SEARCH AND CATEGORY FILTER

    const searchInput = document.getElementById("product-search");
    const categoryButtons = document.querySelectorAll(".category-btn");
    const productCards = document.querySelectorAll(".product-card");
    const productCount = document.getElementById("product-count");
    const noProducts = document.getElementById("no-products");

    let selectedCategory = "all";

    function filterProducts() {

        const searchText = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        let visibleCount = 0;

        productCards.forEach(function (card) {

            const productName = card.dataset.name.toLowerCase();
            const productCategory = card.dataset.category;

            const matchesSearch = productName.includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                productCategory === selectedCategory;

            if (matchesSearch && matchesCategory) {
                card.style.display = "";
                visibleCount++;
            } else {
                card.style.display = "none";
            }

        });

        if (productCount) {
            productCount.textContent = visibleCount;
        }

        if (noProducts) {
            noProducts.hidden = visibleCount !== 0;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }

    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            selectedCategory = button.dataset.category;

            categoryButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            filterProducts();

        });

    });


    // 2. ADD TO CART

    let cart = [];

    const addButtons = document.querySelectorAll(".add-cart-btn");

    addButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const productName = button.dataset.product;

            cart.push(productName);

            button.textContent = "Added ✓";
            button.classList.add("added");

            alert(productName + " added to your demo cart!");

        });

    });


    // 3. OPEN AND CLOSE CHATBOT
 
    const chatbot = document.getElementById("kinzo-chatbot");
    const chatToggle = document.getElementById("kinzo-chat-toggle");
    const chatClose = document.getElementById("chat-close");
    const chatMinimize = document.getElementById("chat-minimize");
    const storeChatButton = document.getElementById("open-chat-store");

    function openChatbot() {
        if (chatbot) {
            chatbot.classList.add("chatbot-open");
        }
    }

    function closeChatbot() {
        if (chatbot) {
            chatbot.classList.remove("chatbot-open");
        }
    }

    if (chatToggle) {
        chatToggle.addEventListener("click", openChatbot);
    }

    if (storeChatButton) {
        storeChatButton.addEventListener("click", function (event) {
            event.preventDefault();
            openChatbot();
        });
    }

    if (chatClose) {
        chatClose.addEventListener("click", closeChatbot);
    }

    if (chatMinimize) {
        chatMinimize.addEventListener("click", closeChatbot);
    }


    // 4. CHATBOT MESSAGING

    const chatInput = document.getElementById("chatbot-input");
    const sendButton = document.getElementById("chatbot-send");
    const chatMessages = document.getElementById("chatbot-messages");
    const suggestions = document.querySelectorAll(".suggestion-btn");

    function getCurrentTime() {

        return new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    }

    function addMessage(message, sender) {

        if (!chatMessages) return;

        const messageDiv = document.createElement("div");
        messageDiv.classList.add("chat-message", sender + "-message");

        const avatar = document.createElement("div");
        avatar.classList.add("message-avatar");
        avatar.textContent = sender === "bot" ? "K" : "You";

        const content = document.createElement("div");
        content.classList.add("message-content");

        const senderName = document.createElement("span");
        senderName.classList.add("message-sender");
        senderName.textContent = sender === "bot" ? "KINZO AI" : "YOU";

        const bubble = document.createElement("div");
        bubble.classList.add("message-bubble");
        bubble.textContent = message;

        const time = document.createElement("span");
        time.classList.add("message-time");
        time.textContent = getCurrentTime();

        content.appendChild(senderName);
        content.appendChild(bubble);
        content.appendChild(time);

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);

        chatMessages.appendChild(messageDiv);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }


    // 5. BASIC PRODUCT RECOMMENDATIONS

    function getBotReply(message) {

        const text = message.toLowerCase();

        const products = Array.from(productCards);

        // Search for products under a budget
        const budgetMatch = text.match(/(?:under|below|less than)\s*(?:rs\.?|npr)?\s*([\d,]+)/i);

        if (budgetMatch) {

            const budget = Number(budgetMatch[1].replace(/,/g, ""));

            const affordableProducts = products.filter(function (card) {

                const priceText = card.querySelector(".product-bottom strong").textContent;
                const price = Number(priceText.replace(/[^\d]/g, ""));

                return price <= budget;

            });

            if (affordableProducts.length > 0) {

                return "I found " + affordableProducts.length +
                    " product(s) within your budget of Rs. " +
                    budget.toLocaleString("en-IN") +
                    ": " +
                    affordableProducts.map(card =>
                        card.querySelector("h3").textContent
                    ).join(", ") +
                    ". You can explore them in our product collection!";

            }

            return "Sorry, I couldn't find products within that budget. Would you like to try a higher budget?";
        }


        // Electronics
        if (text.includes("electronic") || text.includes("headphone") ||
            text.includes("watch") || text.includes("speaker")) {

            return "Here are some electronics you can explore: Wireless Headphones (Rs. 3,499), Smart Watch (Rs. 4,999), and Bluetooth Speaker (Rs. 2,499). Which one interests you?";
        }


        // Fashion
        if (text.includes("fashion") || text.includes("shoe") ||
            text.includes("sneaker") || text.includes("sunglass")) {

            return "You might like our Casual Sneakers (Rs. 2,799) or Classic Sunglasses (Rs. 1,499). Both are available in our Fashion collection!";
        }


        // College recommendations
        if (text.includes("college") || text.includes("student") ||
            text.includes("study")) {

            return "For college, I'd recommend the Everyday Backpack (Rs. 1,899), Wireless Headphones (Rs. 3,499), or Modern Desk Lamp (Rs. 1,299). These could be useful for your daily routine!";
        }


        // Backpack
        if (text.includes("backpack") || text.includes("bag")) {

            return "Our Everyday Backpack costs Rs. 1,899. It's spacious and suitable for college and daily use!";
        }


        // Water bottle
        if (text.includes("bottle") || text.includes("water")) {

            return "Our Insulated Water Bottle costs Rs. 899. It's reusable and designed to keep drinks at the right temperature!";
        }


        // Greetings
        if (text.includes("hello") || text.includes("hi") ||
            text.includes("hey")) {

            return "Hey there! 👋 Welcome to KINZO. Tell me your budget, preferred category, or what you're looking for, and I'll help you find a product!";
        }


        // Help
        if (text.includes("help") || text.includes("what can you do")) {

            return "I can help you explore products, check prices, find products within your budget, and recommend items for college or everyday use. What are you looking for?";
        }


        // Default reply
        return "I'd love to help you find the right product! Could you tell me your budget, preferred category, or what you need the product for?";
    }


    // 6. SEND CHAT MESSAGE

    function sendMessage() {

        if (!chatInput || !chatMessages) return;

        const message = chatInput.value.trim();

        if (message === "") return;

        addMessage(message, "user");

        chatInput.value = "";

        const reply = getBotReply(message);

        setTimeout(function () {
            addMessage(reply, "bot");
        }, 500);

    }

    if (sendButton) {
        sendButton.addEventListener("click", sendMessage);
    }

    if (chatInput) {

        chatInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {
                sendMessage();
            }

        });

    }


    // 7. SUGGESTED QUESTIONS

    suggestions.forEach(function (button) {

        button.addEventListener("click", function () {

            openChatbot();

            if (chatInput) {
                chatInput.value = button.textContent.trim();
                sendMessage();
            }

        });

    });


    // 8. INITIAL PRODUCT COUNT

    filterProducts();

});