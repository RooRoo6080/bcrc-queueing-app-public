# BCRC Queueing

React App hosted by Firebase with Firestore, Firebase Auth, and Google Cloud Functions backend

**For Competitors**  
Public view of Tournament Page:  
<img width="1334" height="691" alt="image" src="https://github.com/user-attachments/assets/bb37639c-4c3e-4aaf-9822-269afb350538" />


* Open a tournament by going to [app.bcrcbots.com](http://app.bcrcbots.com) and entering the bolded 8-digit tournament ID given to you by the Event Organizer  
* Competitors can see:  
  * Which match is currently happening, on deck, and queueing  
  * All robot timers, so competitors can keep track of their repair time  
  * Embedded, interactive Challonge bracket  
  * If the EO is streaming on YouTube, each match will be time stamped and linked under Match List  
* Competitors get live updates of the data shown above

---

**Event Organizer Usage Instructions**  
---

***ACCOUNT CREATION***

1. Head to [https://challonge.com/settings/developer](https://challonge.com/settings/developer), log in, and **copy the v1 API key**  
2. Go to Sign In → Create Account from the top right of this page. The last box is where you can enter the API key you just copied

---

***TOURNAMENT CREATION***

* Create your tournament on Challonge as you would do normally  
  * Note that only these types of tournaments are compatible:  
    * Type: Single Stage  
    * Format: Single or Double Elimination

---

***BCRC QUEUEING USAGE***

1. **When ready, start the tournament from Challonge.com**  
2. Sign in to app.bcrcbots.com, and then go to Dashboard \-\> Your Tournament Name

Admin view of Tournament Page:  
<img width="1388" height="746" alt="image" src="https://github.com/user-attachments/assets/e4dc7954-523f-40ba-8536-c0c48b041b40" />


* Robot Timers (Stopwatches)  
  * Are null (--:--) at the start of the tournament or after it finishes  
  * When a match score is reported using the *Report Result* button, the two participants of that match have their stopwatches set to 00:00  
  * When a stopwatch hits 22:00 (22 minutes), it turns green to indicate that the repair time guarantee has been satisfied  
    * Modify the limit to that of your choice in Tournament Settings (gear icon to the right of the tournament name)  
  * Manually edit each robot’s stopwatch with the pencil icon  
* Current Match / On Deck / Queueing (Match Schedule)
  * Choose which match is playing and which 2 are on deck / queueing from a dropdown that displays each valid match, with robot timers next to each robot name  
  * After the Current Match has had its results reported, On Deck automatically moves to Current and Queueing moves to On Deck, leaving Queueing empty  
* YouTube Match Timestamping  
  * Copy and paste your YouTube stream link in the appropriate text box in the Tournament Settings (gear icon) popup  
    * Ensure stream is unlisted or public, not private  
* Embedded, interactive Challonge bracket  
* Match Schedule and Robot Timers are updated live for all who have the tournament page open, whether signed in or not  
  * Multiple event staff (multiple queuers, judges, etc.) can have this page open and live-edit it with real-time updates when signed in  
  * Competitors (no login necessary) can view the Match Schedule and robot repair time on their own devices  
* If a match result needs to be reverted or changed, make the modification on Challonge and refresh the BCRC Queueing tournament page

Contact: reuelriju@gmail.com
