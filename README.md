# Grocery List App

A modern mobile grocery shopping list manager built with React Native and Expo. Keep track of your grocery items, set daily reminders, get AI-powered shopping insights, and pin store locations on a map.

## Getting Started

### Running the App

**On Your Phone (Recommended)**
1. Download the **Expo Go** app from the App Store (iOS) or Google Play (Android)
2. Open this project in Replit
3. Click the URL bar at the top and scan the QR code with your phone
4. The app will open in Expo Go

**In Your Browser**
1. Click the "Run" button in Replit
2. The web version will load automatically (some features like maps are phone-only)

### Creating an Account

1. Open the app and tap **Sign Up**
2. Enter your email and create a password
3. Tap **Sign Up** to create your account
4. You'll be logged in automatically

## Features

### Managing Your Grocery List

**Adding Items**
1. Go to the **Grocery** tab
2. Tap the **+** button in the bottom right
3. Fill in the item details:
   - **Name**: What you need to buy (required)
   - **Quantity**: How many you need (e.g., "2 lbs", "1 dozen")
   - **Category**: Group similar items (Produce, Dairy, Meat, etc.)
   - **Store Location**: Optionally add where to find it
4. Tap **Save** to add the item

**Marking Items as Purchased**
- Tap the checkbox next to any item to mark it as bought
- You'll receive a notification confirming the purchase
- Purchased items move to a separate section

**Editing Items**
- Tap on any item to open the edit screen
- Make your changes and tap **Save**

**Deleting Items**
- Swipe left on any item to reveal the delete button
- Tap **Delete** to remove it from your list

**Searching and Filtering**
- Use the search bar at the top to find items by name
- Tap category buttons to filter by type (Produce, Dairy, etc.)

### Store Locations (Phone Only)

When adding or editing an item, you can pin where to find it:

1. Enter a **Store Name** (optional)
2. Tap **Add map pin for store location**
3. Allow location access when prompted
4. Tap anywhere on the map to drop a pin, or use the crosshair button to use your current location
5. The location will be saved with your item

### Daily Shopping Reminders

Set a daily notification to remind you to check your grocery list:

1. Go to the **Profile** tab
2. Find **Daily Shopping Reminder** in Preferences
3. Toggle it on and select your preferred time
4. Choose hour, minute, and AM/PM
5. Tap **Set Reminder**

Turn it off anytime by toggling the switch.

### AI Grocery Insights

Get personalized shopping tips powered by AI:

1. Go to the **AI** tab
2. View automatic insights based on your grocery list
3. Chat with the AI assistant for meal ideas, substitutions, and more
4. Ask questions like:
   - "What can I make with my current items?"
   - "Suggest healthy alternatives"
   - "What am I missing for pasta night?"

### Dark Mode

Switch between light and dark themes:

1. Go to the **Profile** tab
2. Find the **Theme** option
3. Toggle between Light and Dark mode

## Tips for Best Results

- **Organize by Category**: Use categories to group items and shop more efficiently
- **Add Store Locations**: Pin where you found items to remember for next time
- **Set Daily Reminders**: Never forget to check your list before heading out
- **Use AI Insights**: Get recipe ideas based on what's already on your list

## Troubleshooting

**App Won't Load**
- Make sure you have a stable internet connection
- Try closing and reopening Expo Go
- Scan the QR code again

**Notifications Not Working**
- Make sure you've granted notification permissions
- Check your phone's notification settings for Expo Go
- Notifications work best on your phone, not in the browser

**Map Not Showing**
- Maps only work on your phone via Expo Go
- Make sure location permissions are enabled
- The web version shows a helpful message instead

**Items Not Saving**
- Check your internet connection
- Make sure you're logged in
- Try refreshing the app

## Need Help?

If you run into issues:
1. Try refreshing the app (pull down on the screen)
2. Log out and log back in from the Profile tab
3. Close Expo Go completely and reopen it
