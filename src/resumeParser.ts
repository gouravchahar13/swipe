export interface ParsedResumeData {
  name: string;
  email: string;
  phone: string;
}

export const parseResumeFromText = (text: string): ParsedResumeData => {
  const result: ParsedResumeData = {
    name: '',
    email: '',
    phone: '',
  };

  const emailRegex = /([a-zA-Z0-9._+-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;

  const emailMatch = text.match(emailRegex);
  if (emailMatch && emailMatch[0]) {
    result.email = emailMatch[0];
  }

  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch && phoneMatch[0]) {
    result.phone = phoneMatch[0];
  }

  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (line.length > 3 && line.length < 50 && !emailRegex.test(line) && !phoneRegex.test(line)) {
      const hasMultipleWords = line.split(/\s+/).length >= 2;
      if (hasMultipleWords) {
        result.name = line;
        break;
      }
    }
  }

  return result;
};

export const readPDFFile = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const typedArray = new Uint8Array(e.target?.result as ArrayBuffer);
        const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default;
        const data = await pdfParse(typedArray);
        resolve(data.text);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

export const parseResume = async (file: File): Promise<ParsedResumeData> => {
  let text = '';

  if (file.type === 'application/pdf') {
    text = await readPDFFile(file);
  } else {
    throw new Error('Only PDF files are supported');
  }

  return parseResumeFromText(text);
};