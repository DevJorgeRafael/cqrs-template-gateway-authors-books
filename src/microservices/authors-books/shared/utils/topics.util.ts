import { TOPICS_AUTHORS } from "../../authors/utils/topics.util";
import { TOPICS_BOOKS } from "../../books/utils/topics.util";
import { TOPICS_AUTHORS_BOOKS_RELATION } from "../../authors-books/utils/topics.util";

export const TOPICS_AUTHORS_BOOKS = {
    ...TOPICS_AUTHORS,
    ...TOPICS_BOOKS,
    ...TOPICS_AUTHORS_BOOKS_RELATION,
};
