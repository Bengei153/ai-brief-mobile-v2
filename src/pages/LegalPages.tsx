import React from 'react';
import { Link } from 'react-router-dom';
import { APP_NAME, SUPPORT_EMAIL, WEBSITE_URL } from '../config/app';

/**
 * Privacy Policy and Terms. Written from what the AI Brief backend actually does.
 * Review before launch (this is a plain-language draft, not legal advice) and keep it in step with the product.
 * The same text must be published on the website (e.g. https://ai-brief.space/privacy): Google Play requires a public URL.
 */
export const LEGAL_UPDATED = 'December 2026';

const Doc: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <article className="m-legal listing-page">
    <header>
      <p className="m-greet__date">{APP_NAME}</p>
      <h1 className="font-serif">{title}</h1>
      <p className="m-legal__updated">Last updated: {LEGAL_UPDATED}</p>
    </header>
    {children}
    <nav className="m-legal__links" aria-label="Legal">
      <Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Use</Link><Link to="/delete-account">Delete account</Link>
    </nav>
  </article>
);

export const PrivacyPage: React.FC = () => (
  <Doc title="Privacy Policy">
    <p>{APP_NAME} is a learning and news app about AI, run from Lagos, Nigeria. This policy explains what we collect, why, who helps us run the service, and the choices you have. Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>

    <h2 className="font-serif">What we collect</h2>
    <ul>
      <li><strong>Account details</strong> when you register: your name, email address and a password. Passwords are stored only in hashed form.</li>
      <li><strong>Your preferences and activity</strong>: interests you pick, bookmarks, reactions, who you follow, and learning progress (points, streaks and badges).</li>
      <li><strong>What you post</strong>: comments, community posts and images you upload. These are public to other users, with your name.</li>
      <li><strong>Premium purchases</strong>: if you subscribe, payment is handled by Google Play (in the Android app from Google Play) or by our payment provider Paystack (on the website). We keep the payment reference or purchase token, amount, status and your Premium dates, never your card number.</li>
      <li><strong>AI features</strong>: text you type into the AI assistant or page builder is sent to AI model providers to produce a reply.</li>
      <li><strong>Newsletter</strong>: your email address, if you subscribe.</li>
      <li><strong>On your phone</strong>: the app stores your sign-in, settings, which announcements you have seen, and people you blocked. This stays on your device.</li>
    </ul>
    <p>The app contains no advertising and no analytics or tracking tools.</p>

    <h2 className="font-serif">How we use it</h2>
    <p>To run your account, personalise what you see, show your contributions, process Premium, send the newsletter you asked for, keep the community safe, and fix problems. We do not sell your data.</p>

    <h2 className="font-serif">Who helps us</h2>
    <p>We use service providers who process data on our behalf: image hosting (Cloudinary), payments (Google Play for subscriptions in the Android app, Paystack on the website), AI model providers (such as Anthropic, Google and OpenAI), email delivery (Brevo) and cloud hosting. They may only use the data to provide their service to us.</p>

    <h2 className="font-serif">Background alerts</h2>
    <p>If you turn on alerts, the app checks our public content lists every so often and shows a notification when something new is published. These checks do not include your account or personal data. You can turn alerts off at any time on the Alerts screen.</p>

    <h2 className="font-serif">Keeping and deleting your data</h2>
    <p>You can delete your account in the app (More, then Delete account). This removes your profile, preferences, bookmarks, follows, reactions, comments, posts, notifications and learning progress. We keep payment records only as long as the law and our accounting require, and we may keep backups for a short time before they are overwritten.</p>

    <h2 className="font-serif">Security</h2>
    <p>The app talks to our servers over encrypted connections. No system is perfectly secure, so please use a strong, unique password.</p>

    <h2 className="font-serif">Children</h2>
    <p>{APP_NAME} is not meant for children under 13, and we do not knowingly collect their data. If you think a child has given us information, email us and we will delete it.</p>

    <h2 className="font-serif">Your choices</h2>
    <p>You can ask to see, correct or delete your data by emailing us, or delete your account yourself in the app. Changes to this policy will be posted here with a new date.</p>
    <p>Website: <a href={WEBSITE_URL}>{WEBSITE_URL.replace(/^https?:\/\//, '')}</a></p>
  </Doc>
);

export const TermsPage: React.FC = () => (
  <Doc title="Terms of Use">
    <p>By using {APP_NAME} you agree to these terms. If you do not agree, please do not use the app.</p>

    <h2 className="font-serif">Your account</h2>
    <p>Give accurate details and keep your password private. You are responsible for what happens under your account.</p>

    <h2 className="font-serif">Community rules</h2>
    <p>Comments and posts are public. Do not post anything that is illegal, hateful, harassing, sexually explicit, violent, spammy, misleading, or that infringes someone else's rights or privacy. You can report any comment, or block a person so you no longer see their comments. We may remove content and suspend or close accounts that break these rules.</p>

    <h2 className="font-serif">Your content</h2>
    <p>You keep ownership of what you post. You give us permission to display it in the app and website so the community can see it. Please only post things you have the right to share.</p>

    <h2 className="font-serif">AI-generated content</h2>
    <p>Articles, summaries and assistant replies may be produced or assisted by AI and can contain mistakes. They are for learning and information, not professional, legal, medical or financial advice. Check important facts yourself.</p>

    <h2 className="font-serif">Premium</h2>
    <p>Premium unlocks extra features for the period you pay for. Prices and terms are shown before you pay. In the Android app from Google Play, Premium is a Google Play subscription that renews automatically until you cancel it in Google Play; on the website it is handled by our payment provider.</p>

    <h2 className="font-serif">Links and tools</h2>
    <p>We link to third-party tools and websites. We do not control them and are not responsible for them.</p>

    <h2 className="font-serif">Changes and ending</h2>
    <p>We may update the app and these terms. You can stop using {APP_NAME} and delete your account at any time. The service is provided "as is", and to the extent the law allows, we are not liable for indirect losses.</p>

    <p>Contact: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
  </Doc>
);
