import { projects } from './projects';
const TASK: Record<string, string> = {
	'union-bridge': 'Make a false claim and see how the system finds it',
	'name-service': 'Register a name before a bot takes it',
	'hardware-wallet': 'Find the changed transaction',
	'collective-dao': 'Get sufficient votes before the time limit',
	remittance: 'Find a route for a payment when the rules change',
	identity: 'Find the data that does not agree with the record',
	microservices: 'Keep four services in operation at high load',
	'lottery-board': 'Find the machine that is not fair',
	obiex: 'Match the orders by price, then by time',
	sportive360: 'Predict the scores and lead the table',
	'uptime-monitor': 'Set the limits for an alarm'
};
export const work = projects.map((p) => ({ ...p, task: TASK[p.slug] }));
