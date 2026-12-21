import type { Landing } from './types.ts';

// Texts from docs/roteiro-novo.md; sample data from Appendix C.
export default {
	meta: {
		title: 'Hauz.dev · the home of those who develop',
		description:
			'Feed, communities, events and recognition for developers. Connect GitHub and show what you build. Invite-only.',
		ogDescription:
			'Haus means house in German. Hauz.dev is the home of those who develop, where the conversation and the work live together.'
	},
	nav: {
		label: 'Main',
		features: 'Explore',
		how: 'Invite',
		faq: 'FAQ',
		login: 'Log in',
		haveInvite: 'I have an invite',
		openApp: 'Open Hauz.dev',
		wantInvite: 'How to get an invite',
		skip: 'Skip to sign up'
	},
	hero: {
		eyebrow: 'hauz.dev · the home of those who develop',
		title: 'Your code has a home.',
		text: 'Post what you are building, gather people around it and let GitHub tell the rest. Hauz.dev is where the conversation and the work live together.',
		primary: 'I have an invite',
		primaryHint: 'Hauz.dev is invite-only. Already got a code? Start here.',
		secondary: 'See the house',
		noInvite: 'No invite? We explain how to get one, further down.',
		invited: {
			title: 'Someone saved a key for you.',
			text: 'You were invited to Hauz.dev. Create your account and come in.',
			primary: 'Use my invite',
			note: 'The code is already filled in.'
		},
		demo: {
			alt: 'Sample Hauz.dev post: a repository received three commits, someone commented “They finally fixed the cache” and another person left a recognition.',
			commits: 'received 3 commits on',
			branch: 'main',
			comment: 'They finally fixed the cache.',
			thanks: 'Thanks for reviewing my PR yesterday.',
			minutes: '2 min ago'
		}
	},
	name: {
		line: 'Haus means “house” in German.',
		text: 'We swapped the “s” for a “z” and added “.dev” at the end to make clear whose house this is. Hauz.dev is where developers arrive, take off their shoes and stay. Where a project has an address, friends know where to find you and what you built stays on the wall after the conversation ends.',
		close: 'Every house has rooms. Come see ours.',
		pronounce: 'How to say it',
		pronunciation: 'Say it like “house”, just with a German accent.',
		alt: 'The word Haus, German for house, turns into Hauz.dev.'
	},
	feed: {
		kicker: 'The living room',
		title: 'The living room, where everyone passes through.',
		text: 'The feed is the first thing you see when you open Hauz.dev, with posts from the people, communities and projects you follow.',
		points: [
			[
				'For you.',
				'The feed follows the interests you picked. No mysterious algorithm: your interests live in your settings and you change them whenever you want.'
			],
			['Friends.', 'Only people you follow who follow you back.'],
			[
				'Sorting.',
				'Newest, most voted, most commented, most viewed or least voted, for those who like digging.'
			]
		],
		tabs: ['For you', 'Friends'],
		sorts: ['Newest', 'Most voted', 'Most commented', 'Most viewed', 'Least voted'],
		actions: ['Upvote', 'Downvote', 'Comment', 'Repost', 'Quote', 'Copy link', 'Report'],
		posts: {
			text: 'After three years of running away, I finally understood monads. Don’t ask me to explain.',
			poll: 'Which database for the new project?',
			options: ['Postgres', 'SQLite', 'a JSON file, trust me'],
			github: 'received 3 commits on main'
		},
		close: 'But the living room is just the start. Every topic deserves its own room.',
		alt: 'Sample Hauz.dev feed, with the For you and Friends tabs and three posts: a text, a poll and a GitHub update.'
	},
	communities: {
		kicker: 'The bedrooms',
		title: 'A room for every topic.',
		text: 'Communities are spaces with channels. Each channel covers one topic, channels are grouped into categories and every community has its own feed. Questions go to #help, announcements go to #news and memes go to #off-topic.',
		uses: [
			[
				'Open source project',
				'Split announcements, questions, contributing and roadmap into different channels. The community stops answering the same question in five places.',
				['announcements', 'questions', 'contributing', 'roadmap']
			],
			[
				'Study group',
				'One channel per subject, another for materials and another to plan the next meetup.',
				['algorithms', 'databases', 'materials', 'meetups']
			],
			[
				'Games',
				'Devlog, playtest, art and feedback, each in its own corner.',
				['devlog', 'playtest', 'art', 'feedback']
			],
			['Friends', 'One channel and no rules. That works too.', ['general']]
		],
		categories: [
			['Getting started', ['welcome', 'rules']],
			['Project', ['news', 'help', 'contributing']],
			['Chat', ['off-topic', 'jobs']]
		],
		points: [
			['Templates.', 'The community starts with ready-made channels.'],
			['Open or closed.', 'In closed ones, you approve join requests.'],
			['Badge.', 'Official communities are identified.'],
			['Presence.', 'Online, do not disturb, away or offline.']
		],
		question: 'How do I make the bar chart stack instead of group?',
		answers: [
			'There is a `stack: true` option in the series config.',
			"And if you want percentages, use `stack: 'percent'`."
		],
		official: 'Notable project',
		members: 'Members',
		presence: ['Online', 'Do not disturb', 'Away', 'Offline'],
		close: 'And when the house needs to decide something, everyone sits at the table.',
		alt: 'Sample community with three categories: Getting started, Project and Chat, each with its channels.'
	},
	table: {
		kicker: 'The table',
		title: 'Decide together. Meet up.',
		text: '',
		poll: {
			kicker: 'Poll',
			open: 'Postgres or SQLite? Tabs or spaces? Ship on Friday, yes or no?',
			text: 'Create a poll with 2 to 10 options, choose how long it stays open and let the community vote. When it ends, the result stays there for everyone to see.',
			question: 'What should the next version be called?',
			options: [
				['Aurora', 28],
				['Basalt', 34],
				['Comet', 25],
				['let the intern pick', 13]
			],
			ends: 'Ends in 2 days'
		},
		event: {
			kicker: 'Event',
			open: 'Review call, launch stream, in-person meetup, weekend hackathon.',
			text: 'Create the event with a title, description, date and place. Whoever is going clicks I’m going and everyone sees how many people will be there.',
			title: 'v2.0 review',
			when: 'Saturday, 3 pm · #general',
			going: 'I’m going',
			cancel: 'Cancel attendance',
			people: 'attendees'
		},
		pollAlt:
			'Sample poll: “What should the next version be called?”, with four options. Basalt is winning.',
		close:
			'After the conversation and the decision, the memory remains. And every house has a photo wall.',
		alt: 'Sample event: v2.0 review, Saturday at 3 pm, in the general channel, with 24 attendees.'
	},
	wall: {
		kicker: 'The wall',
		title: 'Good work deserves a spot on the wall.',
		text: 'In most places, the help you gave disappears as the conversation scrolls up. On Hauz.dev it stays on your profile.',
		recognition: [
			'Recognitions',
			'Someone helped you find that 2 a.m. bug? Patiently reviewed your first PR? Explained recursion for the fifth time without losing their cool? Write a recognition on that person’s profile. It only shows up after they approve it.',
			'You choose who can send you recognitions (everyone, friends only, best friends only or no one) and who can comment on them. Organizations send and receive them too.'
		],
		quotes: [
			['Taught me git bisect and I was never the same again.', 'bruno', 'ceci'],
			['Answered my question in #help on a Sunday morning.', 'davi', 'ana'],
			['Reviewed 40 files of my PR without complaining. Hero.', 'edu', 'fê']
		],
		tooltip: 'Written by {by}, approved by {approved}',
		achievements: [
			'Achievements and reputation',
			'Your profile unlocks achievements as you take part. Visitors see how many you have and which ones are left. And your participation becomes reputation: whoever arrives later sees your journey, not just your latest post.',
			'12 of 30 unlocked'
		],
		verified: [
			'Verification',
			'Maintain a well-known project? Represent a company? A known person in the dev community? Request the verified badge with your links and proof.'
		],
		verifiedLabel: 'Verified user',
		profile: ['Profile', 'Your profile is the door to your room. Decorate it.'],
		profileDemo: {
			name: 'ana',
			pronouns: 'she/her',
			bio: 'I make small games and big charts.',
			org: 'Firefly Studio'
		},
		achievementsAlt: 'Achievement shelf with 12 of 30 unlocked.',
		close: 'What you build shows. What you help build does too.',
		alt: 'Three sample recognitions hanging on a profile.'
	},
	gate: {
		kicker: 'The front desk',
		title: 'From a group of five friends to a project with thousands of people.',
		text: 'On Hauz.dev, every community has roles with a name, color, position in the hierarchy and permissions. You decide who posts, who comments, who pins, who creates events and who moderates.',
		roles: ['Maintainers', 'Moderation', 'Contributors', 'Members'],
		groups: ['General', 'Posts', 'Management'],
		permissions: ['View channels', 'Create posts', 'Pin posts', 'Manage roles'],
		unsaved: 'You have unsaved changes',
		save: 'Save',
		questions: [
			[
				'What if I want a channel where only the team posts?',
				'Each channel can allow, deny or leave neutral every permission for a role or person.'
			],
			[
				'What about when someone crosses the line?',
				'Mute for a few minutes, kick or ban. Hide a post and restore it later if it was a mistake.'
			],
			['What if the community is closed?', 'Join requests land in a queue to approve or decline.'],
			['And reports?', 'Each report shows who reported, the reason, who decided and why.'],
			[
				'What if someone on the team messes up?',
				'Everything the team does goes into an audit log.'
			],
			[
				'What if I need to leave the project?',
				'Transfer the community. You have to hold the button for five seconds, because it cannot be undone.'
			]
		],
		hold: 'Hold for 5 seconds to transfer',
		holding: 'Keep holding…',
		close: 'Moderation shows up when you need it and stays out of the way when you don’t.',
		alt: 'Role editor with four roles and permissions grouped into General, Posts and Management.'
	},
	office: {
		kicker: 'The office',
		title: 'Speak as a team, not just as a person.',
		text: 'Create an organization for your project, studio or company. It has its own profile, its own username and posts in its own voice.',
		points: [
			'Invite the team and give each person only what they need: post on behalf of the organization, vote, follow, edit the profile, approve recognitions.',
			'Switch accounts in one click to post as the organization, then go back to your personal account.',
			'With affiliation, the organization shows up next to your name.',
			'What each person does on behalf of the organization is recorded in the audit log.'
		],
		org: 'Firefly Studio',
		post: 'The demo of our new game comes out on Friday. Everyone who joined the playtest gets their name in the credits.',
		by: 'by ana',
		switcher: ['ana', 'Firefly Studio'],
		alt: 'Profile of a sample organization with a badge, three affiliated people and an announcement posted by one of them.'
	},
	workshop: {
		kicker: 'The workshop',
		title: 'Every dev house has a workshop.',
		text: '',
		github: 'GitHub',
		steps: [
			'In settings, open GitHub integrations and enter the repository as owner/repository. Copy the URL and the secret (the secret is shown only once).',
			'On GitHub, create a webhook with that URL and secret.',
			'Pushes, releases and issues automatically become posts.'
		],
		apps: 'Apps',
		appPoints: [
			'Create bots for your organization. Each app has a username, image, token and a list of permissions requested on install.',
			'Public (anyone can install) or private (allow list).',
			'Generating a new token invalidates the old one and closes open connections.',
			'An app only gets permissions that whoever installs it also has.',
			'Up to 20 apps per community, marked with the APP tag. Verified apps get their own badge.'
		],
		bots: [
			['Doorman', 'welcome'],
			['Deploy', 'deploy status'],
			['Monday', 'weekly poll'],
			['Reminder', 'event reminder']
		],
		botsNote: 'Bot examples. They are not apps offered by Hauz.dev.',
		appAlt: 'Card of a sample app with the APP tag and a verified badge.',
		push: 'became a post in the feed',
		close: 'If it can be automated, someone here will automate it. Now they can.',
		alt: 'A git push in the terminal becomes a post in the Hauz.dev feed.'
	},
	lock: {
		kicker: 'The lock',
		title: 'Your house, your key.',
		text: '',
		security: 'Security',
		privacy: 'Privacy',
		left: [
			'Sign in with a **passkey**, no password',
			'**Two-step verification** with an authenticator app and recovery codes',
			'See and end open **sessions**',
			'Use **multiple accounts** and switch between them'
		],
		right: [
			'**Private account**: only people you accept see what you post',
			'Choose **who can comment**',
			'**Hide the list** of who you follow',
			'Decide whether your profile **shows up in search engines**',
			'Choose, item by item, **what can be recorded** about your browsing, or turn it all off'
		],
		extra:
			'Blocked profiles cannot interact with you; external links ask for confirmation, except for domains on your trusted list.',
		close: 'You decide who comes in. To the house and to your data.',
		alt: ''
	},
	bell: {
		kicker: 'The doorbell',
		title: 'It only rings when it matters.',
		text: 'Choose what becomes a notification on Hauz.dev, in the browser and by email. New follower, comment, recognition, event: each has its own switch.',
		details: [
			'Test button for browser notifications.',
			'On iPhone and iPad, notifications require adding Hauz.dev to the home screen.',
			'Every email has one-click unsubscribe.'
		],
		presence: 'Online, do not disturb, away or offline. When you are focused, everyone knows.',
		columns: ['Hauz.dev', 'Browser', 'Email'],
		rows: ['New follower', 'Comment', 'Recognition', 'Event'],
		alt: 'Notification table with columns for Hauz.dev, the browser and email.'
	},
	windows: {
		kicker: 'The windows',
		title: 'Everyone decorates their own way.',
		text: 'Pick a theme, tweak the colors and build your profile gradient. Hauz.dev is available in Portuguese, English, Spanish and French.',
		themes: ['Light', 'Dark', 'Sepia'],
		alt: 'The same post card in three different themes.'
	},
	invite: {
		title: 'The door is narrow on purpose.',
		text: 'Hauz.dev grows by referral. Everyone who comes in was invited by someone who already lives here. That way the conversation stays good, the feed stays clean and communities grow with people who want to be there.',
		haveCode: [
			'I already have a code.',
			'Create your account, enter the code and pick your username.',
			'Create account'
		],
		noCode: [
			'I don’t have one yet.',
			'Ask whoever showed you Hauz.dev. People who already live here generate invites in their settings.',
			'Copy the Hauz.dev link'
		],
		steps: [
			'Create your account (email and password or GitHub)',
			'Enter the code',
			'Pick your username'
		],
		hint: 'The code comes from someone who is already on Hauz.dev.',
		copied: 'Link copied',
		message:
			'Hi! I want to join Hauz.dev and thought of you. It is invite-only. Do you have a code to send me?'
	},
	faq: {
		title: 'Frequently asked questions',
		items: [
			[
				'What is Hauz.dev?',
				'A social network and community space for developers, with a feed, channels, polls, events, recognitions and GitHub integration.'
			],
			[
				'Why is it called Hauz.dev?',
				'It comes from Haus, German for house. We swapped the “s” for a “z” and added “.dev” to say whose house it is.'
			],
			[
				'Do I need to know how to code to join?',
				'No. Hauz.dev was made for developers, but anyone who is invited is welcome.'
			],
			[
				'Why do I need an invite?',
				'To grow with people who were brought in by someone and keep the house tidy.'
			],
			[
				'How do I get an invite?',
				'Ask someone who already has an account. Invites are generated in settings.'
			],
			[
				'Can I join as a company or project?',
				'Yes. Create your personal account and then an organization, with a profile, roles and bots.'
			],
			[
				'Does it work on mobile?',
				'Yes, in the browser. On iPhone and iPad, add Hauz.dev to your home screen to get notifications.'
			],
			[
				'Is my data recorded?',
				'Only what you allow. Each kind of record can be turned off and the history can be deleted.'
			],
			['Can I delete my account?', 'Yes, in settings. Deletion is permanent.'],
			['Which languages is it in?', 'Portuguese, English, Spanish and French.']
		],
		getCode: 'See how to get one'
	},
	final: {
		title: 'Come in. The house is yours.',
		text: 'Bring what you are building. The right people are already here.',
		primary: 'Create account',
		secondary: 'Log in'
	},
	footer: {
		tagline: 'Haus means house. Hauz.dev is yours.',
		home: 'Home',
		features: 'Explore',
		login: 'Log in',
		register: 'Create account'
	},
	sticky: 'I have an invite'
} satisfies Landing as Landing;
