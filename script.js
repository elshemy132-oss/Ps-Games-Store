function syncGames(){

    let data = JSON.parse(localStorage.getItem("games") || "[]");

    document.querySelectorAll(".card").forEach(card => {

        let title = card.querySelector("h3").innerText;

        let game = data.find(g => g.title === title);

        if(game){
            card.dataset.ps5 = game.ps5;
            card.dataset.ps4 = game.ps4;
            card.dataset.secondary = game.secondary;
        }
    });
}

window.addEventListener("load", syncGames);
let links = document.querySelectorAll("nav a");

function setActive() {

    let hash = window.location.hash;
    let page = window.location.pathname.split("/").pop();

    links.forEach(link => {

        link.classList.remove("active");

        let href = link.getAttribute("href");

        // لو section links (#home #games)
        if (href.startsWith("#")) {
            if (href === hash || (href === "#home" && hash === "")) {
                link.classList.add("active");
            }
        }

        // لو صفحة عادية (about.html)
        else {
            if (href === page) {
                link.classList.add("active");
            }
        }

    });
}

window.addEventListener("load", setActive);
window.addEventListener("hashchange", setActive);
let cart = [];
let currentGame = null;

let selectedVersion = "Primary PS5";
let selectedPrice = 0;

/* ADD TO CART */
function addToCartFromData(game){
    let existing = cart.find(i => i.title === game.title);

    if(existing){
        existing.qty += 1;
    } else {
        cart.push({...game, qty:1});
    }

    updateCart();
    showToast(game.title + " added to cart");

    localStorage.setItem("cart", JSON.stringify(cart));

    let icon = document.querySelector(".cart-icon");
    icon.classList.remove("bounce");

    setTimeout(()=> icon.classList.remove("bounce"), 400);
}

function changeQty(index, amount){
    cart[index].qty += amount;

    if(cart[index].qty <= 0){
        cart.splice(index,1);
    }

    updateCart();
    localStorage.setItem("cart", JSON.stringify(cart));
}

/* LOAD ON START */
window.addEventListener("load", () => {

    loadGames();
    syncGames();

    let savedCart = localStorage.getItem("cart");

    if(savedCart){
        cart = JSON.parse(savedCart);
        updateCart();
    }

    let theme = localStorage.getItem("theme");

    if(theme === "light"){
        document.body.classList.add("light");
    }
});

/* UPDATE CART */
function updateCart(){
    document.getElementById("cart-count").innerText = cart.length;

    let cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach((item, index)=>{
        total += item.price * item.qty;

        let div = document.createElement("div");
        div.className = "cart-item";

        div.style.animationDelay = (index * 80) + "ms";

        div.innerHTML = `
            <div class="cart-info">
                <span>${item.title}</span>
                <small>$${item.price} x ${item.qty}</small>
            </div>

            <div class="cart-actions">
                <button onclick="changeQty(${index}, -1)">-</button>
                <button onclick="changeQty(${index}, 1)">+</button>
                <button onclick="removeItem(${index})">X</button>
            </div>
        `;

        cartItems.appendChild(div);
    });

    document.getElementById("totalPrice").innerText =
        "Total: $" + total.toFixed(2);
}

/* REMOVE ITEM */
function removeItem(index){
    cart.splice(index,1);
    updateCart();
    localStorage.setItem("cart", JSON.stringify(cart));
}

/* OPEN CART */
function openCart(){
    document.getElementById("cartBox").style.display = "block";
    document.getElementById("overlay").style.display = "block";

    setTimeout(()=>{
        document.getElementById("cartBox").classList.add("show");
        document.getElementById("overlay").classList.add("show");
    },10);
}

/* CLOSE CART */
function closeCart(){
    document.getElementById("cartBox").classList.remove("show");
    document.getElementById("overlay").classList.remove("show");

    setTimeout(()=>{
        document.getElementById("cartBox").style.display = "none";
        document.getElementById("overlay").style.display = "none";
    },300);
}

/* GAME DETAILS */
function openGameDetails(card){

    let title = card.querySelector("h3").innerText;
    let img = card.querySelector("img").src;

    currentGame = { title, img, card };

    selectedVersion = "Primary PS5";
    selectedPrice = parseFloat(card.dataset.ps5);

    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalImg").src = img;

    document.getElementById("modalPrice").innerText =
        selectedVersion + " - $" + selectedPrice;

    document.getElementById("gameModal").style.display = "flex";

    document.getElementById("modalAddBtn").onclick = function(){
        addToCartFromData({
            title: currentGame.title + " (" + selectedVersion + ")",
            price: selectedPrice
        });

        closeGameDetails();
    };
}


/* CLOSE MODAL */
function closeGameDetails(e){
    if(e) e.stopPropagation();
    document.getElementById("gameModal").style.display = "none";
}

/* SEARCH */
function searchGames(){

    let input = document.getElementById("searchInput").value.toLowerCase();

    document.querySelectorAll(".card").forEach(card => {

        let title = card.querySelector("h3").innerText.toLowerCase();

        card.style.display = title.includes(input) ? "block" : "none";
    });
}

/* TOAST */
function showToast(message){

    const toast = document.getElementById("toast");

    if(!toast) return;

    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(()=>{
        toast.classList.remove("show");
    },2000);
}

/* THEME */
function toggleTheme(){

    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){
        localStorage.setItem("theme","light");
    } else {
        localStorage.setItem("theme","dark");
    }
}

/* CLEAR CART */
function clearCart(){
    cart = [];
    updateCart();
    localStorage.removeItem("cart");
}

/* CARD CLICK */
document.querySelectorAll(".card").forEach(card=>{
    card.addEventListener("click",(e)=>{

        if(e.target.classList.contains("add-btn")) return;

        openGameDetails(card);
    });
});

/* ADD BUTTON CLICK */
document.querySelector(".game-container").addEventListener("click",(e)=>{

    if(!e.target.classList.contains("add-btn")) return;

    e.stopPropagation();

    let card = e.target.closest(".card");

    let title = card.querySelector("h3").innerText;
    let price = parseFloat(card.querySelector("p").innerText.replace("$",""));

    addToCartFromData({title, price});
});

document.querySelectorAll(".card, .sub-card").forEach(card => {

    if (card.querySelector(".game-type")) return;

    let label = document.createElement("span");
    label.className = "game-type";
    label.innerText = "Full";

    let price = card.querySelector("p");

    if (price) {
        card.insertBefore(label, price);
    }
});

/* PRICE ANIMATION */
let priceEl = document.getElementById("modalPrice");

if(priceEl){
    priceEl.classList.add("price-anim");

    setTimeout(()=>{
        priceEl.classList.remove("price-anim");
    },200);
}

/* CART BUTTON FROM CARD */
function addFromCard(btn){

    let card = btn.closest(".card");

    let title = card.querySelector("h3").innerText;
    let price = parseFloat(card.querySelector("p").innerText.replace("$",""));

    let game = { title, price };

    let existing = cart.find(i => i.title === title);

    if(existing){
        existing.qty += 1;
    } else {
        cart.push({...game, qty:1});
    }

    updateCart();
    localStorage.setItem("cart", JSON.stringify(cart));
    showToast(title + " added");
}

/* ANIMATION OBSERVER */
let observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
        if(entry.isIntersecting){
            entry.target.classList.add("show");
        }
    });
});

document.querySelectorAll(".card, .about-box").forEach(el=>{
    el.classList.add("hidden");
    observer.observe(el);
});
function scrollToGames(){
    document.getElementById("games").scrollIntoView({
        behavior: "smooth"
    });
}
function loadGames(){

    let data = JSON.parse(localStorage.getItem("games") || "[]");

    document.querySelectorAll(".card").forEach(card => {

        let title = card.querySelector("h3").innerText;

        let game = data.find(g => g.title === title);

        if(game){
            card.dataset.ps5 = game.ps5;
            card.dataset.ps4 = game.ps4;
            card.dataset.secondary = game.secondary;

            card.querySelector(".price").innerText =
                "$" + game.ps5;
        }
    });
}
function selectVersion(version, e){

    document.querySelectorAll("#gameVersions button")
    .forEach(b => b.classList.remove("active"));

    if(e && e.target){
        e.target.classList.add("active");
    }

    let price = 0;

    switch(version){

        case "Primary PS5":
            price = currentGame.card.dataset.ps5;
            break;

        case "Primary PS4":
            price = currentGame.card.dataset.ps4;
            break;

        case "Secondary":
            price = currentGame.card.dataset.secondary;
            break;
    }

    selectedVersion = version;
    selectedPrice = parseFloat(price);

    document.getElementById("modalPrice").innerText =
        version + " - $" + selectedPrice;
}
let games = JSON.parse(localStorage.getItem("games") || "[]");

let select = document.getElementById("gameSelect");
function addSubscription(title, price){

    let existing = cart.find(i => i.title === title);

    if(existing){
        existing.qty += 1;
    } else {
        cart.push({
            title: title,
            price: price,
            qty: 1
        });
    }

    updateCart();
    localStorage.setItem("cart", JSON.stringify(cart));
    showToast(title + " added to cart");
}




document.querySelectorAll(".sub-card").forEach(card => {

    card.addEventListener("click", function(e){

        if(e.target.classList.contains("add-btn")) return;

        currentGame = {
            title: card.querySelector("h3").innerText,
            img: card.querySelector("img").src,
            card: card
        };

        selectedVersion = "Primary PS5";
        selectedPrice = parseFloat(card.dataset.ps5);

        document.getElementById("modalTitle").innerText =
            currentGame.title;

        document.getElementById("modalImg").src =
            currentGame.img;

        document.getElementById("modalPrice").innerText =
            selectedVersion + " - $" + selectedPrice;

        document.getElementById("gameModal").style.display = "flex";

        document.getElementById("modalAddBtn").onclick = function(){

            addToCartFromData({
                title: currentGame.title + " (" + selectedVersion + ")",
                price: selectedPrice
            });

            closeGameDetails();
        };
    });
});

document.querySelector(".sub-container").addEventListener("click", function(e){

    if(!e.target.classList.contains("add-btn")) return;

    let card = e.target.closest(".sub-card");

    currentGame = {
        title: card.querySelector("h3").innerText,
        img: card.querySelector("img").src,
        card: card
    };

    selectedVersion = "Primary PS5";
    selectedPrice = parseFloat(card.dataset.ps5);

    document.getElementById("modalTitle").innerText =
        currentGame.title;

    document.getElementById("modalImg").src =
        currentGame.img;

    document.getElementById("modalPrice").innerText =
        selectedVersion + " - $" + selectedPrice;

    document.getElementById("gameModal").style.display = "flex";

    document.getElementById("modalAddBtn").onclick = function(){

        addToCartFromData({
            title: currentGame.title + " (" + selectedVersion + ")",
            price: selectedPrice
        });

        closeGameDetails();
    };
});
