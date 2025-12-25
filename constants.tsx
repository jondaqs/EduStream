
import React from 'react';
import { Book, GraduationCap, Users, ShieldCheck, Wallet, BarChart3 } from 'lucide-react';

export const GRADES = ['Nursery', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

export const SUBJECTS = ['Math', 'Science', 'English', 'Art', 'Coding', 'Social Studies'];

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-5 h-5" /> },
  { id: 'library', label: 'Library', icon: <Book className="w-5 h-5" /> },
  { id: 'classroom', label: 'Classroom', icon: <GraduationCap className="w-5 h-5" /> },
  { id: 'verification', label: 'Verification', icon: <ShieldCheck className="w-5 h-5" />, roles: ['ADMIN'] },
  { id: 'community', label: 'Community', icon: <Users className="w-5 h-5" /> },
  { id: 'wallet', label: 'Wallet', icon: <Wallet className="w-5 h-5" />, roles: ['TEACHER'] },
];

export const MOCK_CONTENT: any[] = [
  {
    id: '1',
    title: 'Adventures in Addition',
    description: 'Learn simple math through colorful stories.',
    grade: 'Grade 1',
    subject: 'Math',
    authorName: 'Mrs. Higgins',
    price: 5,
    thumbnail: 'https://picsum.photos/seed/math1/400/300',
    body: 'Mathematics is the language of the universe. In this lesson, we explore how 1 apple plus 1 apple makes 2 apples!',
    quizzes: [
      { id: 'q1', question: 'What is 2 + 2?', type: 'MULTIPLE_CHOICE', options: ['2', '3', '4', '5'], correctAnswer: '4', marks: 5 }
    ]
  },
  {
    id: '2',
    title: 'The Secret Life of Plants',
    description: 'Explore biology and photosynthesis basics.',
    grade: 'Grade 3',
    subject: 'Science',
    authorName: 'Prof. Oak',
    price: 12,
    thumbnail: 'https://picsum.photos/seed/science1/400/300',
    body: 'Plants are amazing living organisms. They use sunlight to create food!',
    quizzes: [
      { id: 'q2', question: 'What do plants need to grow?', type: 'OPEN', marks: 10 }
    ]
  }
];
