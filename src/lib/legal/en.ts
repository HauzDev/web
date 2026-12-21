import type { Legal } from './types.ts';

export default {
	updated: 'Last updated: December 20, 2026',
	terms: {
		title: 'Terms of Service',
		summary: 'The rules for using Hauz.dev. By creating an account, you agree to them.',
		sections: [
			{
				title: 'The service',
				text: [
					'Hauz.dev is a social and community network for people who build projects. It brings together profiles, posts, communities with channels, events, acknowledgments, organizations, apps and integrations.',
					'These terms apply together with the Privacy Policy and each community’s rules. If they conflict, these terms prevail over community rules.',
					'Features may change, be added or be removed at any time. Features under test may be available to some accounts only.'
				]
			},
			{
				title: 'Minimum age',
				text: [
					'You must be at least 16 years old to create an account. Anyone under 16 may not use the service, even with a parent’s permission. If you are 16 or 17, you may only use the service with permission from a parent or legal guardian, who should read these terms and supervise your use.',
					'If we learn that an account belongs to someone under 16, we will close it. We may also close the account of a 16- or 17-year-old who does not have that permission. Parents and guardians can reach us through the contact at the end of this page.'
				]
			},
			{
				title: 'Your account',
				list: [
					'Sign-up is by invitation. If the invitation used by your account is revoked, including because the person who invited you deleted their account, you will need a new invitation to sign in again. Your account and content are not deleted because of this.',
					'Use an email address that belongs to you, protect your password and sign-in methods, and let us know if you suspect misuse. You are responsible for what is done with your account.',
					'Each person may have only one personal account. For projects, use an organization instead of creating another account.',
					'Your account is personal: it may not be sold, given away or transferred.',
					'Usernames may not impersonate another person, project or brand. When a username is released, it stays reserved for its former holder for up to 6 months.'
				]
			},
			{
				title: 'Invitations',
				text: [
					'Invitations are free and personal: they are for bringing in people you know or believe will contribute. Asking for an invitation is allowed, as long as you offer nothing in return. Giveaways run by Hauz.dev itself are also allowed.',
					'If these rules are broken, we may cancel the invitations and suspend or ban the accounts involved: both the person offering the invitation and anyone who obtains it knowing it breaks the rules. If someone tries to charge for an invitation, report it.',
					'Regarding invitations, you may not:'
				],
				list: [
					'Sell, buy, rent, auction or broker invitations, for money, cryptocurrency or any other value.',
					'Trade invitations for products, services, accounts, votes, followers, acknowledgments or other favors.',
					'Require anything in exchange for an invitation, such as payment, a donation, a subscription, promotion or joining another server or site.',
					'Use invitations as a prize or giveaway in promotions, raffles or commercial campaigns without prior permission from the Hauz.dev team.',
					'Post codes in bulk, in public lists or on distribution sites, or send them as spam.',
					'Use bots or scripts to generate, collect, test or guess codes.',
					'Use your own invitations to create additional accounts for yourself, obtain more invitations or manipulate votes and reputation.',
					'Invite someone to get around a suspension or ban, whether yours or someone else’s.',
					'Deceive anyone with fake, used or nonexistent invitations, use them to obtain passwords or personal data, or use someone else’s invitation without permission.'
				]
			},
			{
				title: 'What you post',
				text: [
					'Your content remains yours. You grant us a free, non-exclusive license to store, reproduce, convert the format of and display it solely to operate the service, in line with your privacy settings. The license ends when the content no longer exists in our systems; for deleted posts, this happens when the account is deleted.',
					'You represent that you hold the rights to what you post, including code, text, images, videos, files and information brought in by integrations such as GitHub. Posting code on Hauz.dev does not change its license.',
					'Public content can be seen by anyone, including people without an account, and can be copied and shared beyond our control. Before posting, check that the text, images and files contain no passwords, access keys or personal data.',
					'Posts and messages made in places an app can access (such as a community where it is installed or the organization’s own profile) may be read and processed by that app, as described in Apps.'
				]
			},
			{
				title: 'What is not allowed',
				list: [
					'Breaking the law or other people’s rights, including copyrights and trademarks.',
					'Harassment, threats, hate speech, discrimination or exposing third parties’ personal data without permission.',
					'Any sexual content involving people under 18, and content that encourages violence or self-harm.',
					'Nudity or sexually explicit content, including in avatars, banners, names and bios, and intimate images of anyone shared without their consent.',
					'Posting passwords, access keys or private code belonging to other people or companies without permission.',
					'Spam, scams, vote or reputation manipulation and fake accounts, including to get around penalties.',
					'Distributing malware, attacking the service, bypassing usage limits or scraping data in bulk without permission.',
					'Automating your personal account: using bots, scripts, unofficial clients or any automatic means to post, comment, vote, follow, send invitations or act on your behalf. Automation is only allowed through apps, within their rules.'
				]
			},
			{
				title: 'Reputation, achievements and badges',
				text: [
					'Reputation is calculated from the votes your posts and comments receive. Achievements come from your use of the service. Acknowledgments are written by other people about you and represent the opinion of whoever wrote them.',
					'None of this has monetary value, and it may not be sold or transferred. We may change how it is calculated, recalculate values and undo gains obtained through manipulation.',
					'The verification badge means our team has reviewed the profile, community or app. It is not an endorsement or a guarantee of what is posted, and it can be withdrawn.'
				]
			},
			{
				title: 'Communities and events',
				text: [
					'Owners and moderators may set their own rules and mute, kick, ban and hide posts in their community, as long as those rules do not contradict these terms.',
					'Events are created and run by the people who post them, not by Hauz.dev. Check who is organizing before you take part, especially in face-to-face meetings. Organizers are responsible for the event and for the information they share.'
				]
			},
			{
				title: 'Organizations',
				text: [
					'Creating an organization requires approval. Whoever makes the request declares that they may represent the project, team or company.',
					'The organization defines its roles and what each member may do on its behalf. Anyone posting on behalf of an organization remains personally responsible for what they post.'
				]
			},
			{
				title: 'Apps',
				text: [
					'Approved organizations may create apps (bots): automated accounts, marked with the APP badge, that join communities as members once installed by someone with permission to do so. Each app acts with the token and permissions it was given.',
					'By installing an app, a community’s administrators agree that it may read what is posted in the places and permissions granted and act there. If you post in a community with apps installed, understand that they can read those posts. Apps do not read content from private communities where they are not installed, nor your private account data such as email and password.'
				],
				list: [
					'The organization behind an app decides how it uses the data it reads. It is the controller of that data and must have its own privacy policy and terms, accessible to users, and comply with Brazil’s data protection law (LGPD) and other applicable law. Hauz.dev is not responsible for that processing but may act against apps that violate these terms.',
					'Apps may not impersonate people, hide that they are apps, scrape data in bulk, sell it or use it for any purpose other than the one disclosed. They may not spam, manipulate votes or reputation, bypass usage limits or moderation, or ask for passwords, tokens or sensitive data.',
					'The token is the app’s password: whoever holds it is responsible for what is done with it and must keep it secret. If it leaks, generate a new one immediately.',
					'We may limit, suspend or delete apps and penalize the organization for abuse. A community’s administrators can remove an app at any time, and removing an app does not delete what it already posted.'
				]
			},
			{
				title: 'Signing in with Hauz and third-party services',
				text: [
					'Other sites and applications may offer sign-in with your Hauz.dev account. Before you authorize one, you see what data it is asking for. Authorization does not let it post or act on your behalf, and you can revoke it in the settings.',
					'Developers of these applications must ask only for the data they need, use it only for the purpose they disclosed, protect it, delete it when the person asks and have their own privacy policy. We may block applications that fail to do so.',
					'Third-party links, integrations and services, such as GitHub and Google, follow their own terms. We are not responsible for what happens outside Hauz.dev.'
				]
			},
			{
				title: 'Reports and moderation',
				text: [
					'If you find something that violates these terms, the law or your rights, including copyright, report it through the platform and explain why. If you have no account, use the contact at the end of this page. False reports made in bad faith are also abuse.',
					'We may remove content, issue warnings, revoke invitations and badges, and suspend or ban accounts, communities and organizations that violate these terms or the law. The measure is proportionate to the severity, and in serious cases it may be applied without a prior warning.',
					'To appeal a decision, reach us through the contact at the end of this page and tell us why it should be reviewed.'
				]
			},
			{
				title: 'What belongs to Hauz.dev',
				text: [
					'The Hauz.dev name, brand, visual design and software belong to guidf, who is responsible for the service, and may not be used in a way that suggests a partnership or approval that does not exist. The open source components we use follow their own licenses, listed on the credits page.'
				]
			},
			{
				title: 'Closing your account',
				text: [
					'You can delete your account in the settings. First, you must delete or transfer any communities and organizations you are the sole owner of. When you delete your account, the invitations you gave are revoked, and people who joined through them will need a new one.',
					'While an account is suspended or banned, it cannot be deleted, including by request through the contact at the end of this page; deletion becomes available only once the suspension ends or is lifted. This does not remove the rights over your data that the law guarantees.',
					'What is deleted and what is kept is described in the Privacy Policy.'
				]
			},
			{
				title: 'Warranties and liability',
				text: [
					'The service is provided as is, with no guarantee of uninterrupted or error-free operation. Keep copies of anything important.',
					'To the extent permitted by law, we are not liable for indirect damages or for content posted by users. Nothing here limits rights that Brazilian law grants you, including as a consumer, or liability that the law does not allow to be excluded.'
				]
			},
			{
				title: 'Changes to these terms',
				text: [
					'We may update these terms, and the date at the top shows the current version. Adjustments that do not change your rights or obligations, such as wording fixes, apply once published.',
					'Material changes require you to accept the new version on your next visit: we record which version you accepted and, until you accept, your account is paused, not deleted. If you do not agree, you can delete your account.'
				]
			},
			{
				title: 'Governing law and contact',
				text: [
					'These terms are governed by Brazilian law, and the state courts of Porto Alegre (RS), Brazil, have jurisdiction, except where the law entitles you to the courts of your place of residence. If any part of these terms is found invalid, the rest remains in force.',
					'Hauz.dev is maintained by guidf. Contact: guidf@guidf.com. We are also on Discord at discord.gg/Qng37TUVrm.'
				]
			}
		]
	},
	privacy: {
		title: 'Privacy Policy',
		summary: 'What data Hauz.dev processes, why, for how long, and how you control it.',
		sections: [
			{
				title: 'In short',
				list: [
					'We do not sell your data and we use no advertising or third-party trackers.',
					'Your feed is ordered by what you do on Hauz.dev, not by reading the content of posts, and you can turn off the optional records it uses.',
					'What you post in public places can be seen by anyone.',
					'You can edit your data, clear your history and delete your account in the settings.'
				],
				text: [
					'The controller of the data described here, meaning the one who decides how it is used, is guidf, who is responsible for Hauz.dev (contact: guidf@guidf.com), under Brazil’s data protection law (LGPD).'
				]
			},
			{
				title: 'Data you give us',
				list: [
					'Account: email, password (stored only as a hash), language and the version of the terms you accepted.',
					'Profile: username, name, bio, pronouns, avatar, banner and any accounts on other networks you choose to add.',
					'Content and interactions: posts, comments, votes, polls, events, acknowledgments, follows, blocks, communities, organizations and reports.',
					'Files: images, videos and code files. We remove metadata from images and videos, such as location, before storing them. For code files, we also store the file name.',
					'Invitations: those you received and generated, the status of each one and who used them.',
					'Security: public passkey data and the two-factor secret. Biometrics stay on your device and never reach us.',
					'Preferences: privacy and notification options, presence status, external sites you trust and what you mark as "Not recommended" or "Not interested".',
					'Verification badge and organization creation: full name, proof, links and your request message. Verification requests are read only by you and administrators.'
				]
			},
			{
				title: 'Data collected while you use the service',
				list: [
					'Sessions: IP address, browser or device identification and access dates, visible to you in Settings.',
					'History of posts you have seen.',
					'Interest signals (what you open, like, follow or take part in) and time spent on pages, posts, profiles and communities. These records include no IP, device, location or typed text.',
					'Presence: whether you are online now, according to the status you choose.',
					'Technical data, such as IP, date and address accessed, to keep the service running, limit abuse and check that you are not a bot.'
				],
				text: [
					'When you act on behalf of an organization, seen-post history and interests are recorded for the organization, separately from yours.'
				]
			},
			{
				title: 'Data we receive from third parties',
				list: [
					'Sign-in with GitHub or Google: your account identifier on those services, to recognize you when you sign in.',
					'GitHub integration: repository data sent by the webhooks you set up, such as pushes, releases and pull requests.'
				]
			},
			{
				title: 'What we use it for',
				list: [
					'Providing the service: signing you in, showing content, sending notifications and emails for confirmation, password reset and security, such as new sign-ins (performance of the contract).',
					'Protecting the platform: preventing fraud and abuse, including misuse of invitations, rate limiting and moderation (legitimate interest).',
					'Ordering your feed and calculating reputation and achievements (legitimate interest, with controls in settings).',
					'Email digest: if you stay away for 2 weeks, we send up to 5 posts you may like. You can turn it off in settings or from the email itself (legitimate interest).',
					'Important notices by email, only if you turn this option on (consent).',
					'Complying with legal obligations and exercising rights in legal proceedings.'
				]
			},
			{
				title: 'How your feed is ordered',
				text: [
					'An automated system chooses the order of posts. It considers who posted, where and when, the post’s format, how much interaction it had and what you have done on Hauz.dev. It does not analyze the text, images or files.',
					'Under Privacy, in the settings, you can turn off each optional record; under History, you can clear what has been stored. You can also ask for a community, channel, profile or post to stop being recommended, and undo that choice later. Without these records, your feed is less personalized.'
				]
			},
			{
				title: 'Who sees your data',
				list: [
					'Other people, according to what you publish and your privacy settings. This includes your reputation, your achievements, which you can hide, and whether you are online. Profiles may appear in search engines, which you can turn off.',
					'Whoever gave you an invitation, who sees that you used it.',
					'Community moderators, as needed to moderate. They do not see your email or IP.',
					'The platform team, as needed to moderate, protect accounts and provide support. Administrators can look up an account’s email and status.',
					'Sites and applications you authorize to use sign-in with Hauz, only with the data shown in the authorization: the account identifier and, if requested, your public profile, email and non-private communities, with the channels and posts they show.',
					'Authorities, when legally required.'
				]
			},
			{
				title: 'Providers and international transfers',
				text: [
					'We use companies that process data on our behalf or to provide their own service, only as needed for Hauz.dev to work. Some may process data outside Brazil, with the safeguards the LGPD requires.'
				],
				list: [
					'Hosting: servers and database.',
					'Cloudflare: storage of images, videos and files, and Turnstile, which checks that you are not a bot and receives your IP.',
					'Resend: email delivery and tracking of who has unsubscribed.',
					'Google: sign-in, if you use it.',
					'GitHub: sign-in and integration, if you use them.'
				]
			},
			{
				title: 'Apps and organizations',
				text: [
					'Organizations may create apps (bots) that join communities as members. An app installed in a community may read the posts, comments and messages there, as well as members’ public profile data, according to the permissions it was given. It does not access your email, password or sessions.',
					'The organization operating the app is responsible for the data it reads and must have its own privacy policy. We do not control what it does with that data: read the policy before joining communities with apps.',
					'We store each app’s token (only as a hash), its installations, granted permissions and the app’s activity log, visible to the organization’s administrators. Apps are always identified by the APP badge.',
					'To limit an app’s reach, ask the community’s administrators to remove it, leave the community or do not post there. To delete data an app has stored, contact the organization behind it. You can also report abusive apps to us.'
				]
			},
			{
				title: 'Cookies and local storage',
				text: [
					'We use only what is necessary for the service to work and remember your choices. There are no advertising or third-party analytics cookies.'
				],
				list: [
					'Cookies: session, active account, language, appearance (theme and colors) and external sign-in protection.',
					'Browser local storage: signed-in accounts, the organization you are acting as and small interface adjustments.',
					'Cloudflare Turnstile may use its own mechanisms to check that you are not a bot.'
				]
			},
			{
				title: 'How long we keep it',
				list: [
					'Account and content: while the account exists.',
					'Interest signals and time spent: up to 180 days.',
					'History of posts you have seen: until you clear it or delete your account.',
					'Sessions: a session can last up to 2 years if not ended.',
					'Files uploaded but not used in a post: deleted after about 24 hours.',
					'Posts you delete stop being shown but remain stored, with their files, until the account is deleted.',
					'When you delete your account, we erase the account, profile and content. Posts that received replies become an empty placeholder. Reports and audit logs are kept, attributed to a deleted account or with the data needed for safety, and your username may stay reserved for up to 6 months.',
					'We may keep records for as long as the law requires.'
				]
			},
			{
				title: 'Teenagers',
				text: [
					'Hauz.dev is prohibited for anyone under 16. At 16 and 17, use depends on permission from a parent or legal guardian. We do not use anyone’s data, teenager or adult, for advertising.',
					'Parents and guardians can request access to, correction of or deletion of a teenager’s data through the contact at the end of this page. We may ask for confirmation of the relationship before acting. If we learn that we have collected data from someone under 16, we will delete it.'
				]
			},
			{
				title: 'Your controls and rights',
				text: [
					'In settings you can edit your data, make your profile private, turn off search indexing and each optional kind of record, clear your history and interests, end sessions, revoke applications and delete your account.',
					'Under the LGPD, you may also request, free of charge:'
				],
				list: [
					'Confirmation of processing and access to your data.',
					'Correction of incomplete, wrong or outdated data.',
					'Anonymization, blocking or erasure of anything unnecessary or unlawful.',
					'Portability and information about who we share data with.',
					'Withdrawal of consent and objection to processing.',
					'Review of decisions made solely by automated means that affect your interests.'
				]
			},
			{
				title: 'Security',
				text: [
					'We protect passwords with Argon2, offer passkeys and two-factor authentication, email you about new sign-ins and limit sign-in attempts. No system is completely secure. If a significant incident happens, we will notify those affected and Brazil’s data protection authority (ANPD) as the law requires.'
				]
			},
			{
				title: 'Changes and contact',
				text: [
					'We may update this policy, and the date at the top shows the current version. Significant changes are announced and ask for your acceptance again on your next visit.',
					'To exercise your rights or ask questions, write to guidf@guidf.com. General questions can also be sent on our Discord server at discord.gg/Qng37TUVrm. We may ask you to confirm that the account is yours. Do not send documents or sensitive data in public channels. If you are not satisfied with our answer, you can complain to the ANPD.'
				]
			}
		]
	}
} satisfies Legal;
