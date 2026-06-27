import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

export async function exportAsDocx(content: string, filename: string = 'bao-cao-dao-tao-AI') {
  const lines = content.split('\n');
  const paragraphs: Paragraph[] = [];

  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'BÁO CÁO PHÂN TÍCH ĐÀO TẠO - AI',
          bold: true,
          size: 32,
          font: 'Arial',
        }),
      ],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  paragraphs.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`,
          italics: true,
          size: 20,
          font: 'Arial',
          color: '666666',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      paragraphs.push(new Paragraph({ spacing: { after: 100 } }));
      continue;
    }

    // Heading detection
    if (trimmed.startsWith('# ')) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, ''),
              bold: true,
              size: 28,
              font: 'Arial',
            }),
          ],
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 300, after: 200 },
        })
      );
    } else if (trimmed.startsWith('## ')) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, ''),
              bold: true,
              size: 24,
              font: 'Arial',
            }),
          ],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 150 },
        })
      );
    } else if (trimmed.startsWith('### ')) {
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, ''),
              bold: true,
              size: 22,
              font: 'Arial',
            }),
          ],
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 150, after: 100 },
        })
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      // Parse bold markers in bullet points
      const bulletText = trimmed.replace(/^[-*]\s*/, '');
      const runs = parseBoldText(bulletText);
      paragraphs.push(
        new Paragraph({
          children: runs,
          bullet: { level: 0 },
          spacing: { after: 50 },
        })
      );
    } else if (/^\d+\.\s/.test(trimmed)) {
      const numberedText = trimmed.replace(/^\d+\.\s*/, '');
      const runs = parseBoldText(numberedText);
      paragraphs.push(
        new Paragraph({
          children: runs,
          spacing: { after: 50 },
        })
      );
    } else {
      const runs = parseBoldText(trimmed);
      paragraphs.push(
        new Paragraph({
          children: runs,
          spacing: { after: 100 },
        })
      );
    }
  }

  const doc = new Document({
    sections: [{
      properties: {},
      children: paragraphs,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${filename}.docx`);
}

function parseBoldText(text: string): TextRun[] {
  const parts = text.split(/\*\*(.*?)\*\*/);
  const runs: TextRun[] = [];
  parts.forEach((part, index) => {
    if (part) {
      runs.push(
        new TextRun({
          text: part,
          bold: index % 2 === 1,
          size: 22,
          font: 'Arial',
        })
      );
    }
  });
  return runs;
}

export function exportAsTxt(content: string, filename: string = 'bao-cao-dao-tao-AI') {
  // Strip markdown formatting
  const cleaned = content
    .replace(/\*\*/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/^[-*]\s/gm, '• ');
  
  const blob = new Blob([cleaned], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, `${filename}.txt`);
}
