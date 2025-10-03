# Firebase Setup Instructions

To connect this application to your Firebase project, you need to provide your project's configuration details. These are stored in a local environment file that is not committed to version control.

## Steps to Connect Your App:

1.  **Create a `.env.local` file:**
    In the root directory of this project (the main folder), create a new file named `.env.local`.

2.  **Add your Firebase Configuration:**
    Open the `.env.local` file and add the following lines, replacing `your_actual_...` with the values from **your** Firebase project:

    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_actual_auth_domain.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_actual_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_actual_storage_bucket.appspot.com
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_actual_messaging_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_actual_app_id
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_actual_measurement_id
    ```
    *Note: `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` is optional for basic functionality but recommended if you plan to use Google Analytics for Firebase.*

3.  **Where to find these values:**
    You can find these configuration values in your Firebase project console:
    *   Go to your Firebase project: [https://console.firebase.google.com/](https://console.firebase.google.com/)
    *   Select your project.
    *   In the left sidebar, click on "Project settings" (the gear icon ⚙️ next to "Project Overview").
    *   In the "General" tab, scroll down to the "Your apps" section.
    *   If you haven't registered a web app yet, do so by clicking the `</>` (Web) icon and follow the instructions. Give it a nickname (e.g., "My NextJS App"). You don't need to set up Firebase Hosting at this stage.
    *   Once your web app is registered, select it from the list of apps.
    *   Under "Firebase SDK snippet", click on "Config". You'll see the `firebaseConfig` object. Copy the corresponding values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`, `measurementId`) into your `.env.local` file next to the correct `NEXT_PUBLIC_...` variable name.

4.  **Restart your development server:**
    After creating or modifying the `.env.local` file, you **must restart your Next.js development server** for the changes to take effect.
    *   If it's running, stop it (usually with `Ctrl+C` in the terminal).
    *   Run `npm run dev` again.

---

## **Important:** Authorizing Domains for Authentication (e.g., Google Sign-In)

If you are using authentication providers like Google, you must add the domain where your application is running to Firebase's list of authorized domains. If you don't, you will see an `auth/unauthorized-domain` error.

1.  **Go to Firebase Authentication Settings:**
    *   In your Firebase project console, navigate to the **Authentication** section (from the left sidebar).
    *   Go to the **Settings** tab.
    *   Click on **Authorized domains**.

2.  **Add Your Domain:**
    *   Click the **Add domain** button.
    *   Enter the domain where your app is hosted.
        *   **For local development:** If it's not already there, add `localhost`.
        *   **For Firebase Studio / Cloud Workstations:** Add the specific domain of your development environment (e.g., `unique-id.cloudworkstations.dev`). You can find this in your browser's address bar.
    *   Click **Add**.

---

## Security Note:
The `.env.local` file is intended for local development and contains sensitive credentials. It should **not** be committed to your Git repository. A `.gitignore` file has been added to this project to help prevent this. For deployment to a hosting service (like Firebase Hosting, Vercel, Netlify, etc.), you will need to configure these same environment variables in your hosting provider's settings dashboard.

---

Once these steps are completed, the application should connect to your Firebase project successfully. The error message "Firebase configuration is missing..." that you might have seen earlier should disappear, and authentication/database features should start working with your project.
