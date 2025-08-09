const API_KEY = "9609dd5a19ba47519db53cdc8ff753ec"; // Replace with your API key
const API_URL = `https://newsapi.org/v2/top-headlines?country=us&apiKey=${API_KEY}`;

let newsIndex = 0;
let newsData = [];

async function fetchNews() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        if (data.articles.length > 0) {
            newsData = data.articles;
            updateNews();
            setInterval(updateNews, 60000); // Change news every 5 seconds
        }
    } catch (error) {
        console.error("Error fetching news:", error);
    }
}

function updateNews() {
    if (newsData.length === 0) return;

    const news = newsData[newsIndex];
    document.getElementById("news-image").src = news.urlToImage || "placeholder.jpg";
    document.getElementById("news-title").textContent = news.title;
    document.getElementById("news-description").textContent = news.description || "No description available.";
    document.getElementById("news-link").href = news.url;

    newsIndex = (newsIndex + 1) % newsData.length;
}

// Fetch news on load
fetchNews();