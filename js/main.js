const button = document.getElementById("share-button");
const shareMenu = document.getElementById("share-menu");

button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    shareMenu.hidden = isOpen;
});