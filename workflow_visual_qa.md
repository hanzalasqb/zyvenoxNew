# Client and Admin Workflow Visual QA

The `/portal` route renders a clear secure client sign-in card with work tracking language, password recovery, and a prominent portal entry action. The `/admin12-45` route renders a distinct secure console sign-in card with protected-session messaging. The responsive CSS keeps the brief detail grid collapsible to one column at mobile widths, which supports the new shared-file controls and chat panel without requiring a separate route.

## Authenticated admin brief-management verification

After signing in to `/admin12-45`, the Client briefs view rendered seeded brief cards with a visible **Start project** action, milestone status selector, milestone note field, progress bar, client/delivery chat, and **Choose file to share** control. The admin view also rendered client filter chips and unread conversation content. The page is long-form and the brief detail grid is present for both files and chat.

The captured authenticated view displayed several pre-existing seeded test briefs, including the new shared-file controls. No runtime error appeared during navigation or rendering.

## Authenticated client and admin file exchange verification

The authenticated `/portal` dashboard rendered the QA client’s active brief in **In Development** at **67%**, with the milestone tracker, client/delivery chat, unread/update affordance, and secure asset vault. A local client file uploaded successfully and appeared as **Uploaded by you**. A second local file attached to the active brief also uploaded successfully and appeared in the vault.

Returning to the authenticated admin Client briefs view showed `qa-client-brief.txt` under the QA brief’s **Shared project files** section, confirming that client-uploaded brief assets are visible to administrators. The admin card also showed the new **Start project**, progress status selector, milestone note, chat reply, and **Choose file to share** controls. The protected view rendered without runtime errors.

## Completed admin-to-client share-back verification

The isolated QA Operator brief accepted the admin-side local file `qa-admin-share.txt`. After the confirmed **Share with client** action, the admin view showed two brief files: `qa-admin-share.txt` marked **Shared by Zyvenox Lab** and `qa-client-brief.txt` marked **Uploaded by client**. The admin chat also recorded **Shared file: qa-admin-share.txt**.

The authenticated client portal then rendered the same brief at **In Development** with **67% completion**, a **New reply** indicator, the shared-file activity entry, and both files under **Files shared in this brief**. The project vault also listed the admin-shared file and the client-uploaded files, confirming end-to-end two-way file visibility.

## Refined portal UI verification

The linked client brief now visibly presents a three-part project snapshot directly below the status tracker: **Progress 67% / Live milestone tracking**, **Attachments 2 / Files available in this brief**, and **Admin chat 1 / Delivery updates available**. The admin chat automatically opens when activity exists and shows the Zyvenox Lab update. The detailed delivery signal panel still shows the current phase and progress bar, while the brief file list shows both the admin-shared file and the client-uploaded file.

The no-brief state now explains that submitting a brief unlocks private admin chat, secure attachments, and live milestone progress after project start, with a capability row for those three features.
