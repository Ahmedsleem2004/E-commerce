var toTop = document.querySelector(".fa-arrow-up");

window.addEventListener("scroll", () => {

console.log(window.scrollY)
    if (window.scrollY >= 1300) {
        toTop.style.visibility = 'visible';
        toTop.style.opacity = '1';
        toTop.style.transform = 'scale(1)';
    } else {
        toTop.style.visibility = 'hidden';
        toTop.style.opacity = '0';
        toTop.style.transform = 'scale(0)';
    }
});

toTop.onclick = ()=>{
    window.scrollTo({
        top:0,
        behavior:"smooth"
    })
}

