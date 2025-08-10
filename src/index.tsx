import { createRoot } from "react-dom/client";
import App from "./App"; // App component - ensure it doesn't call Firebase services at the top level

// --- Firebase Imports ---
// Place Firebase imports and initialization as early as possible
import { initializeApp, FirebaseApp } from "firebase/app";
import {
  getFirestore,
  connectFirestoreEmulator,
  enableMultiTabIndexedDbPersistence,
  Firestore, // Import Firestore type for type hinting
} from "firebase/firestore";
import {
  getAuth,
  // connectAuthEmulator // Uncomment if you use Auth emulator
  Auth, // Import Auth type for type hinting
} from "firebase/auth";
// ----------------------

// --- Firebase Configuration ---
// ** IMPORTANT: Replace with your actual Firebase project configuration values **
// ----------------------------------------------------------
// --- Other Imports (placed after Firebase init) ---
// Place other imports here that might indirectly lead to Firebase service calls
import { ThemeProvider } from "@mui/material/styles"; // Keep if you use MUI ThemeProvider
import { BrowserRouter } from "react-router-dom"; // Keep if you use React Router
import CssBaseline from "@mui/material/CssBaseline"; // Keep if you use MUI CssBaseline

// material ui theme
import theme from "./theme"; // Keep if you use a custom theme

// fonts - material ui was built with roboto in mind
import "typeface-roboto"; // Keep if you use roboto font

// some global css
import "./index.css"; // Keep if you have global CSS
// ---------------------------------------------------

// --- Initialize Firebase App Synchronously ---
// This block is moved to be as early as possible in the file execution order.

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};
console.log("Initializing Firebase App synchronously...");
let firebaseApp: FirebaseApp;
try {
  firebaseApp = initializeApp(firebaseConfig);
  console.log("Firebase App initialized:", firebaseApp.name);

  // --- Get Firebase Service Instances ---
  // Get instances of Firestore and Auth (if needed) using the initialized app.
  const firestoreDb: Firestore = getFirestore(firebaseApp);
  console.log("Firestore initialized.");

  // Get Auth instance if needed (uncomment if your app uses Firebase Auth)
  // const firebaseAuth: Auth = getAuth(firebaseApp);
  // console.log("Auth initialized.");

  // --- Connect to Firebase Emulators if not in production ---
  if (process.env.NODE_ENV !== "production") {
    console.log("Connecting to Firebase emulators...");
    // connectAuthEmulator(firebaseAuth, 'http://localhost:9099'); // Uncomment and pass firebaseAuth if using Auth emulator
    connectFirestoreEmulator(firestoreDb, "localhost", 8080);
    console.log("Firestore emulator connected.");

    // Enable offline persistence for Firestore (can be async, but doesn't block init)
    // Use .catch() to handle potential errors if persistence fails (e.g., browser support)
    enableMultiTabIndexedDbPersistence(firestoreDb)
      .then(() => console.log("Firestore persistence enabled."))
      .catch((err) =>
        console.error("Failed to enable Firestore persistence:", err)
      );
  }
  // ----------------------------------------------------------
} catch (error) {
  console.error("Failed to initialize Firebase synchronously:", error);
  // If Firebase initialization fails here, we cannot proceed.
  // You might want to render a critical error message to the user outside of React.
  const rootElement = document.getElementById("root");
  if (rootElement) {
    rootElement.innerHTML =
      "<h1>Critical Error</h1><p>Failed to initialize Firebase. Please check the console for details.</p>";
  } else {
    document.body.innerHTML =
      "<h1>Critical Error</h1><p>Failed to initialize Firebase and root element not found.</p>";
  }
  // Prevent further script execution that might rely on Firebase
  throw new Error("Firebase synchronous initialization failed.");
}

// Get the root element from the HTML
const container = document.getElementById("root");

// --- Fix for TS2345: Check if the container element exists ---
// createRoot requires a non-null Element or DocumentFragment.
// If 'root' is not found, log an error and stop.
if (!container) {
  console.error(
    "Root element with ID 'root' not found in the document. Cannot render React app."
  );
  // If container is not found, and Firebase init succeeded, this is a DOM issue.
  throw new Error("Root element 'root' not found."); // Stop execution
}
// Now that we've checked, we know 'container' is not null
const root = createRoot(container);

// --- Function to render the app (Firebase is already initialized by now) ---
// This function is now simpler as initialization happened earlier.
const renderApp = () => {
  console.log("Rendering application...");
  root.render(
    <ThemeProvider theme={theme}>
      <CssBaseline /> {/* Apply basic CSS reset */}
      <BrowserRouter>
        {" "}
        {/* Enable routing */}
        {/* Render the main application component */}
        <App />
      </BrowserRouter>
    </ThemeProvider>
  );
};

// Call the render function to start the React rendering process
renderApp();

// serviceWorkerRegistration.register(); // Removed as requested
