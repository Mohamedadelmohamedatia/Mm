import { CPP_BOOK } from './books/cppBook.js';
import { PYTHON_BOOK } from './books/pythonBook.js';
import { C_BOOK } from './books/cBook.js';
import { CYBERSECURITY_BOOK } from './books/cybersecurityBook.js';

export const PLATFORM_MEDIA = {
  libraryHero: '/src/assets/images/greek_academy_library_1796904510858.jpg',
  greekScholar: '/src/assets/images/greek_philosopher_portrait_1796904513762.jpg',
  laptopWorkspace: '/src/assets/images/laptop_coding_desk_1796894719375.jpg',
};

export const BOOKS = [CPP_BOOK, PYTHON_BOOK, C_BOOK, CYBERSECURITY_BOOK];

export function getBookById(bookId) {
  return BOOKS.find((b) => b.id === bookId) || BOOKS[0];
}

export function getAllLessonsFlat() {
  const list = [];
  for (const book of BOOKS) {
    for (const ch of book.chapters) {
      for (const lesson of ch.lessons) {
        list.push({
          ...lesson,
          bookId: book.id,
          bookTitle: book.title,
          language: book.language,
          chapterId: ch.id,
          chapterTitle: ch.title,
          chapterNumber: ch.number,
        });
      }
    }
  }
  return list;
}

export function getTotalLessonCount() {
  return getAllLessonsFlat().length;
}
