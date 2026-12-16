<p align="center">
  <img src="public/icon.png" width="88" height="88" alt="Splitie app icon">
</p>

# Splitie

**Split the bill. Keep the memories.**

Splitie is a free Android app for sharing expenses with friends. Add the train tickets you booked, the dinner someone else paid for and the cab only three of you took. Splitie shows what each person owes and lets you tap any balance to see how it adds up.

**[Download Splitie for Android](https://github.com/Autumnfalls77777/Splitie-Website/releases/latest/download/splitie.apk)** · [Latest version and release notes](https://github.com/Autumnfalls77777/Splitie-Website/releases/latest) · [Visit Splitie](https://www.splitie.xyz)

## Get started on Android

1. Download `splitie.apk` on your phone using the link above. The APK is the Android installation file.
2. Open it from **Downloads**. If Android asks for permission to install apps from this source, allow it only for the browser or file manager you used. You can switch that permission off again after installation.
3. Tap **Install**, open Splitie and sign in with Google or email.
4. Create a trip and invite your friends, or enter a join code from the host.

Keep [Google Play Protect](https://support.google.com/googleplay/answer/2812853) on. If it flags the file as harmful, stop the installation and [contact support](https://www.splitie.xyz/#support).

**Already using Splitie?** Open **Settings → Check for updates**. If an update needs a new APK, download it from the link above and install it over your existing copy.

## Split your first expense

Say you paid ₹900 for a cab shared by three people. Choose **Add expense**, enter ₹900, select yourself as the payer and include just the three riders. With an equal split, your share is ₹300 and the other two riders each owe you ₹300.

- **Uneven split?** Enter exact amounts, percentages or shares.
- **Checking a balance?** Tap a name under **Your balances** to see the expenses and payments behind the total.
- **Settling up?** Send a reminder or pay through your payment app. The person receiving the money should check that it arrived before tapping **Mark paid**. Splitie records that confirmation and cannot verify a bank transfer.

## Privacy and security

- **Your account.** Splitie uses secure storage on Android for your sign-in session. A local copy of trip data lets you review expenses offline. Account and trip data also sync through Supabase.
- **Your group.** Share the join code only with people you want in the trip. To let someone look without joining, send a read-only summary link. Anyone with that link can see the summary, including names and balances, so keep it out of public posts.
- **Your payments.** Check the recipient and amount in your payment app. Never enter a banking PIN or one-time code in Splitie or send one to support.

Read the [privacy summary](https://www.splitie.xyz/#privacy) for details about analytics and crash reports. The full policy is in **Settings → Info → Privacy Policy**.

<details>
<summary><strong>How can I verify my download?</strong></summary>

Open the [GitHub release](https://github.com/Autumnfalls77777/Splitie-Website/releases) for the version you downloaded. Under **Assets**, find the SHA-256 digest for `splitie.apk`. A different version will usually have a different digest.

On a computer, open a terminal in the folder containing the downloaded file and run the command for your system.

| System | Command |
| --- | --- |
| Windows PowerShell | `Get-FileHash .\splitie.apk -Algorithm SHA256` |
| macOS | `shasum -a 256 splitie.apk` |
| Linux | `sha256sum splitie.apk` |

Compare all 64 characters with the value after `sha256:` on GitHub. Capitalization doesn't matter. **If the values differ, do not install the file.** Download a fresh copy from the official release.

A match confirms the file is identical to the published download. It cannot guarantee that an app is safe.

</details>

## Need help?

[Contact support](https://www.splitie.xyz/#support) or [report a bug](https://github.com/Autumnfalls77777/Splitie-Website/issues/new). Include your Android version, Splitie version and what happened. GitHub issues are public, so hide names, email addresses, join codes, trip links and payment details in screenshots.
