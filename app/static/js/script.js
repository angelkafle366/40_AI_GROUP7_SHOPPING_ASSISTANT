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

});