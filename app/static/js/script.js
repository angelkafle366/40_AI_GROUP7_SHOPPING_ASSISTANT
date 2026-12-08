
document.addEventListener("DOMContentLoaded", function () {

    // 1. PRODUCT SEARCH AND CATEGORY FILTER

    const searchInput = document.getElementById("product-search");
    const categoryButtons = document.querySelectorAll(".category-btn");
    const productCards = document.querySelectorAll(".product-card");
    const productCount = document.getElementById("product-count");
    const noProducts = document.getElementById("no-products");

    let selectedCategory = "all";

    function filterProducts() {

        if (!productCards.length) return;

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

// Search products
    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }

    // Filter by category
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
    
   // 3. CHATBOT BUTTON

    const storeChatButton = document.getElementById("open-chat-store");

    if (storeChatButton) {

        storeChatButton.addEventListener("click", function (event) {

            event.preventDefault();

            const chatbot = document.getElementById("kinzo-chatbot");

            if (chatbot) {
                chatbot.classList.add("chatbot-open");
            } else {
                alert("KINZO AI chatbot will be available here soon!");
            }

        });

    }


    // 4. INITIAL PRODUCT COUNT

    filterProducts();

});