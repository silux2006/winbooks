// =====================================
// 1. FIREBASE INITIALIZATION & FIRESTORE SETUP
// =====================================

// Your confirmed Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD_-TwXZL8VLMIce_NDYZfw7YOtfBDOWZM",
    authDomain: "higz-326a5.firebaseapp.com",
    projectId: "higz-326a5",
    storageBucket: "higz-326a5.firebasestorage.app",
    messagingSenderId: "41734577103",
    appId: "1:41734577103:web:376ee5b71ce523362f50ba"
};

// Check if Firebase is loaded (via the SDK CDNs in index.html)
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    console.log("Winbooks UG: Firebase App Initialized and connected to Firestore.");
} else {
    console.error("Firebase SDK not loaded. Check script tags in index.html for CDN links.");
}

// Initialize Firestore and define the collection name
const db = firebase.firestore();
const BOOKS_COLLECTION = 'books'; 

// Global variable to hold the fetched books for search
let books = [];


// =====================================
// 2. FIRESTORE DATA LOADING
// =====================================

const bookGrid = document.getElementById('bookGrid');
const bookGridContainer = document.querySelector('.book-grid');

/**
 * Fetches all book documents from the Firestore 'books' collection.
 */
async function loadBooksFromFirestore() {
    if (!bookGridContainer) return;

    // Show loading message while fetching data
    bookGridContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; font-size: 1.2em; color: var(--text-dark); margin: 30px;">Loading books from the library...</p>';

    try {
        // Fetch all documents. Using .orderBy('createdAt', 'desc') ensures newer uploads show first, 
        // but requires a rule change. Falling back to simple .get() for robustness.
        const snapshot = await db.collection(BOOKS_COLLECTION).get();
        
        books = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        // Render the fetched books
        renderBooks(books);

    } catch (error) {
        console.error("Error fetching documents: ", error);
        bookGridContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; font-size: 1.2em; color: red;">Failed to load books. Check Firebase configuration and database connection (e.g., security rules).</p>';
    }
}


// =====================================
// 3. DYNAMIC BOOK CARD RENDERING
// =====================================

/**
 * Creates the HTML markup for a single book card.
 */
function createBookCard(book) {
    const placeholderCover = 'https://via.placeholder.com/300x350/0056b3/ffffff?text=Winbooks+UG'; 
    const coverImage = book.coverUrl && book.coverUrl.trim() !== '' ? book.coverUrl : placeholderCover;

    return `
        <div class="book-card">
            <img src="${coverImage}" alt="${book.title} Cover" onerror="this.onerror=null;this.src='${placeholderCover}';">
            <div class="book-info">
                <h3>${book.title}</h3>
                <p><strong>Author:</strong> ${book.author || 'N/A'}</p>
                <p class="category"><strong>Category:</strong> ${book.category || 'General'}</p>
                <!-- Use the Google Drive link as the download URL -->
                <a href="${book.downloadLink}" class="download-btn" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-download"></i> Download
                </a>
            </div>
        </div>
    `;
}

/**
 * Renders a list of books to the book grid.
 */
function renderBooks(bookList) {
    if (bookGrid) {
        bookGrid.innerHTML = bookList.map(createBookCard).join('');
        if (bookList.length === 0) {
            bookGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; font-size: 1.2em; color: var(--text-light);">No books found matching your criteria.</p>';
        }
    }
}

// Start the loading process on page load
if (bookGrid) {
    loadBooksFromFirestore();
}


// =====================================
// 4. SEARCH FUNCTIONALITY (Client-side)
// =====================================

const searchInput = document.getElementById('bookSearch');

function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    // Filter the locally stored 'books' array
    const filteredBooks = books.filter(book => {
        const titleMatch = book.title.toLowerCase().includes(searchTerm);
        const authorMatch = (book.author || '').toLowerCase().includes(searchTerm);
        const categoryMatch = (book.category || '').toLowerCase().includes(searchTerm);

        return titleMatch || authorMatch || categoryMatch;
    });

    renderBooks(filteredBooks);
}

// Attach the search handler to the input event
if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
}
