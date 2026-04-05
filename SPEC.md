This is a simple habit tracker app. It will have two pages. The first page is the habit list page. At first, it won't display any habits. It will have a small notice saying "Create your first habit to get started". There will be a button at the bottom of the page to navigate to the habit creation page. 
The second page will have a small form to create new habits. It will have text input for the habit name and an optional text input for description. There will be an option to choose the completion type for the habit. It can be yes or no, a number, or a time. (Examples include waking up at a certain time, drinking 4 glasses of water, or reading for 20 minutes). The habit form will include an input for the frequency. The user can select which days of the week the habit should be done with a checkbox for each day. Finally, the habit form is filled out and there will be a button to save and create the habit.

After a habit is created, the form will reset and the user can navigate back to the habit list page. It will display the new habit in the list. The list will be sorted by the order in which the habits were created from oldest to newest. Upon clicking on a habit in the list, the user will have three options. The first is to mark it as complete/incomplete. The second is to edit the habit, which will take the user to the habit creation page with the habit information pre-filled. The third option is to delete the habit, which will prompt the user with a confirmation pop-up before deleting the habit. 


If there is any more information that this SPEC file should contain before you begin development, tell me at once.


These are the requirements:

Multiple screens: Your app must have at least 2 screens with navigation between them (In our case this is the habit list page and the habit creation page)
User input: Your app must accept meaningful user input in some form—text fields, buttons, toggles, pickers, sliders, etc. The app should respond to this input in a useful way.
Data persistence: Your app must save at least one piece of data locally so that it survives closing and reopening the app. (You'll use AsyncStorage or a similar local storage solution for this. AI will help you set it up.)
Can be demoed: You must demo your app running on an actual phone or a simulator.
Looks intentional: Your app doesn't need to be beautiful, but it should look like you made design choices: consistent colors, readable text, reasonable spacing. A few minutes of styling goes a long way.