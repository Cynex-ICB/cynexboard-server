import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { generateInviteCode } from '../utils/helpers';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('teacher123', 12);

  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@cynexboard.com' },
    update: {},
    create: {
      email: 'teacher@cynexboard.com',
      passwordHash,
      name: 'Dr. Jane Smith',
      role: 'teacher',
    },
  });

  console.log(`Created teacher: ${teacher.email}`);

  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: {
      email: 'student@example.com',
      passwordHash,
      name: 'John Student',
      role: 'student',
    },
  });

  console.log(`Created student: ${student.email}`);

  const board1 = await prisma.board.upsert({
    where: { id: 'DEMO001' },
    update: {},
    create: {
      id: 'DEMO001',
      title: 'Algebra - Chapter 5: Quadratic Equations',
      subject: 'Mathematics',
      description: 'Live lecture on solving quadratic equations using the quadratic formula',
      visibility: 'invite_only',
      inviteCode: generateInviteCode(),
      ownerId: teacher.id,
      isActive: false,
      pages: {
        create: [
          {
            pageNumber: 1,
            name: 'Introduction',
            elements: [],
            appState: {},
            files: {},
          },
          {
            pageNumber: 2,
            name: 'Quadratic Formula',
            elements: [],
            appState: {},
            files: {},
          },
          {
            pageNumber: 3,
            name: 'Practice Problems',
            elements: [],
            appState: {},
            files: {},
          },
        ],
      },
    },
  });

  console.log(`Created board: ${board1.title} (invite: ${board1.inviteCode})`);

  const board2 = await prisma.board.upsert({
    where: { id: 'DEMO002' },
    update: {},
    create: {
      id: 'DEMO002',
      title: 'Physics - Newton\'s Laws of Motion',
      subject: 'Physics',
      description: 'Understanding the three laws of motion with real-world examples',
      visibility: 'invite_only',
      inviteCode: generateInviteCode(),
      ownerId: teacher.id,
      pages: {
        create: [
          {
            pageNumber: 1,
            name: 'First Law',
            elements: [],
            appState: {},
            files: {},
          },
          {
            pageNumber: 2,
            name: 'Second Law',
            elements: [],
            appState: {},
            files: {},
          },
          {
            pageNumber: 3,
            name: 'Third Law',
            elements: [],
            appState: {},
            files: {},
          },
        ],
      },
    },
  });

  console.log(`Created board: ${board2.title} (invite: ${board2.inviteCode})`);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@cynexboard.com' },
    update: {},
    create: {
      email: 'admin@cynexboard.com',
      passwordHash,
      name: 'Admin',
      role: 'admin',
    },
  });

  console.log(`Created admin: ${admin.email}`);
  console.log('');
  console.log('Seed completed!');
  console.log('Login credentials:');
  console.log('  Teacher: teacher@cynexboard.com / teacher123');
  console.log('  Student: student@example.com / teacher123');
  console.log('  Admin:   admin@cynexboard.com / teacher123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
