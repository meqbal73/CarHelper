// Runs before every test file.
import "@testing-library/jest-dom"; // adds DOM matchers such as toBeInTheDocument()
import { TextDecoder, TextEncoder } from "util";

// The old jsdom used by react-scripts lacks these; React Router 7 needs them.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
