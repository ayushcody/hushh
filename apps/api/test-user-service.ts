import { userService } from './src/services/user.service.ts';

async function test() {
    console.log('Testing UserService...');
    try {
        const user = await userService.getUserById('user-001');
        console.log('User found:', user);
    } catch (error) {
        console.error('Test failed:', error);
    }
}

test();
