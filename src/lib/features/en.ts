import type { Features } from './types.ts';

export default {
	communities: {
		name: 'Communities and channels',
		summary: 'A space for each group, with topics split into channels.',
		sections: [
			{
				title: 'Getting started',
				steps: [
					'In the sidebar, click “Add community”.',
					'Search for an existing community or create your own.',
					'When creating, pick a template: Basic, Open source, Study, Product or Games.'
				]
			},
			{
				title: 'Channels and categories',
				text: 'Each channel gathers the posts on one topic, and categories group related channels. The community also has its own feed.'
			},
			{
				title: 'Who can see it',
				terms: [
					['Public', 'Open to anyone.'],
					['Account holders only', 'Visible only to people logged in to Hauz.'],
					['Private', 'Joining takes a request, which the team accepts or declines.']
				]
			},
			{
				title: 'In your sidebar',
				text: 'Drag communities into the order you like. A community name cannot be changed after creation.'
			}
		]
	},
	posts: {
		name: 'Posts and feed',
		summary: 'Text, polls and conversations in one place.',
		sections: [
			{
				title: 'Building a post',
				text: 'A post has a title and can combine several text blocks and polls, in any order. Before publishing, pick the community and channel.'
			},
			{
				title: 'Polls',
				text: 'A poll has 2 to 10 options and stays open for 1 hour, 1 day, 3 days or 7 days.'
			},
			{
				title: 'What you can do with a post',
				terms: [
					['Vote', 'Up or down.'],
					['Comment', 'Reply and follow the conversation.'],
					['Repost', 'Share it as is or add your own comment.'],
					['Mention', 'The person you mention is notified.']
				]
			},
			{
				title: 'Home feed',
				text: 'It is the first screen after logging in. The interests you set help personalize it.'
			}
		]
	},
	events: {
		name: 'Events',
		summary: 'Set up meetups inside a community and see who is going.',
		sections: [
			{
				title: 'Creating an event',
				steps: [
					'Someone allowed to manage events opens the community settings.',
					'Fill in title, description, start and location.',
					'Choose the channel where members will gather around the event.'
				]
			},
			{ title: 'Attending', text: 'Tap “Attend”. If plans change, cancel the same way.' },
			{
				title: 'Alerts',
				text: 'You can get reminders, learn when an event starts or changes and, if you organize it, who confirmed.'
			}
		]
	},
	acknowledgments: {
		name: 'Acknowledgments',
		summary: 'A record on your profile of what friends saw you do.',
		sections: [
			{
				title: 'From sending to your profile',
				steps: [
					'A friend writes about something standout you did.',
					'You get a notification.',
					'You approve or reject it.',
					'Only approved ones show on your profile.'
				]
			},
			{
				title: 'Who your friends are',
				text: 'Two people who follow each other are friends. Only friends can send acknowledgments.'
			},
			{
				title: 'Your limits',
				text: 'In settings you decide who can send acknowledgments and who can comment on them, down to best friends only or nobody.'
			}
		]
	},
	profile: {
		name: 'Profile and privacy',
		summary: 'How you appear and who can see or reply.',
		sections: [
			{
				title: 'Your profile',
				text: 'Name, bio, pronouns and approved acknowledgments. People can follow you, and you can mark best friends.'
			},
			{
				title: 'Controls',
				terms: [
					['Private account', 'Following requires you to accept the request.'],
					['Who sees your posts', 'Everyone, followers or friends.'],
					['Who can comment', 'From everyone down to nobody.'],
					['Search engines', 'You decide whether your profile shows up.'],
					['Blocking', 'Blocked profiles cannot interact with you.']
				]
			},
			{
				title: 'What is recorded',
				text: 'Each kind of record, such as opened posts or visited profiles, has its own switch. The history of what you opened can be cleared.'
			},
			{
				title: 'Verification badge',
				text: 'Send your full name, proof and links. The request is reviewed before the badge appears.'
			}
		]
	},
	organizations: {
		name: 'Organizations and accounts',
		summary: 'Act as yourself or for a team without leaving the app.',
		sections: [
			{
				title: 'Creating an organization',
				text: 'You send a creation request and follow its review. Once approved, the organization has its own profile.'
			},
			{
				title: 'Working as a team',
				terms: [
					['Members', 'Invited by the organization.'],
					['Roles', 'Define what each member can do.'],
					['Community access', 'Can be restricted to a list.'],
					['Audit log', 'Shows who did what.']
				]
			},
			{
				title: 'Switching who acts',
				text: 'From the account selector at the top of the sidebar, enter as an organization or switch to another personal account. Several accounts can stay connected in one browser.'
			}
		]
	},
	moderation: {
		name: 'Roles and moderation',
		summary: 'Clear rules on who can do what in each community.',
		sections: [
			{
				title: 'Roles',
				text: 'Each role has a name, color, position and permissions. Higher positions rank higher, and role managers can only change roles below their own.'
			},
			{
				title: 'Per-channel exceptions',
				text: 'On a channel or category, you can allow or deny permissions for a role or a specific person.'
			},
			{
				title: 'Tools',
				terms: [
					['Mute', 'For a set duration.'],
					['Kick and ban', 'Remove the person; a ban prevents returning.'],
					['Hide post', 'Disappears from the community and can be restored.'],
					['Reports', 'Spam, harassment, hate and other reasons, to resolve or dismiss.'],
					['Audit log', 'Record of actions, with before and after.']
				]
			}
		]
	},
	security: {
		name: 'Account security',
		summary: 'Passkeys, second factor and control of connected devices.',
		sections: [
			{
				title: 'Log in with a passkey',
				text: 'Use your device biometrics or security key, with no password to type.'
			},
			{
				title: 'Turning on two-step verification',
				steps: [
					'Open Settings and find two-factor authentication.',
					'Add the key shown to your authenticator app.',
					'Enter the generated code to confirm.'
				]
			},
			{
				title: 'Sessions',
				text: 'See connected devices and end one of them or all the others at once.'
			},
			{
				title: 'Invites',
				text: 'Creating an account requires an invite code. On the invites screen you generate, copy and revoke yours.'
			}
		]
	},
	notifications: {
		name: 'Notifications',
		summary: 'Know what happened and choose what deserves an alert.',
		sections: [
			{
				title: 'What arrives',
				terms: [
					['People', 'New followers, follow requests and best friends.'],
					['Posts', 'Comments, mentions, votes, reposts, quotes and polls.'],
					['Events', 'Reminders, start, changes and attendees.'],
					['Communities', 'Join requests, roles and moderation notices.']
				]
			},
			{ title: 'Pick your alerts', text: 'Each type can be turned on or off in settings.' },
			{
				title: 'Counter',
				text: 'The sidebar shows how many notifications are unread, and you can mark all as read.'
			}
		]
	},
	github: {
		name: 'GitHub integration',
		summary: 'Updates from your repositories, posted automatically.',
		sections: [
			{
				title: 'Connecting a repository',
				steps: [
					'In Settings, open integrations and enter the repository.',
					'Copy the webhook address and secret. The secret is shown only once.',
					'On GitHub, add both to the repository webhooks.'
				]
			},
			{
				title: 'Stopping',
				text: 'Delete the integration in settings when you no longer want updates.'
			}
		]
	}
} satisfies Features;
