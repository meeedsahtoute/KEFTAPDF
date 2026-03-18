import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export class PDFService {
  static async createDocument(
    blocks: { type: "text" | "image"; content: string | File }[]
  ): Promise<Uint8Array> {
    try {
      const pdfDoc = await PDFDocument.create();
      let page = pdfDoc.addPage();

      const { width, height } = page.getSize();
      let currentY = height - 50;

      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontSize = 12;

      for (const block of blocks) {
        // TEXT
        if (block.type === "text" && typeof block.content === "string") {
          const lines = block.content.split("\n");

          for (const line of lines) {
            if (currentY < 50) {
              page = pdfDoc.addPage();
              currentY = height - 50;
            }

            page.drawText(line, {
              x: 50,
              y: currentY,
              size: fontSize,
              font,
              color: rgb(0, 0, 0),
            });

            currentY -= 20;
          }

          currentY -= 10;
        }

        // IMAGE
        else if (block.type === "image" && block.content instanceof File) {
          const img = block.content;

          if (!img.type.startsWith("image/")) {
            console.warn("Invalid image type");
            continue;
          }

          const arrayBuffer = await img.arrayBuffer();

          let embeddedImg;

          if (img.type === "image/png") {
            embeddedImg = await pdfDoc.embedPng(arrayBuffer);
          } else if (
            img.type === "image/jpeg" ||
            img.type === "image/jpg"
          ) {
            embeddedImg = await pdfDoc.embedJpg(arrayBuffer);
          } else {
            console.warn("Unsupported image format");
            continue;
          }

          const maxWidth = width - 100;

          let imgWidth = embeddedImg.width;
          let imgHeight = embeddedImg.height;

          if (imgWidth > maxWidth) {
            const ratio = maxWidth / imgWidth;
            imgWidth = maxWidth;
            imgHeight = imgHeight * ratio;
          }

          if (currentY - imgHeight < 50) {
            page = pdfDoc.addPage();
            currentY = height - 50;
          }

          page.drawImage(embeddedImg, {
            x: 50,
            y: currentY - imgHeight,
            width: imgWidth,
            height: imgHeight,
          });

          currentY -= imgHeight + 20;
        }
      }

      return await pdfDoc.save();
    } catch (error) {
      console.error("PDF Error:", error);
      throw new Error("Failed to create PDF");
    }
  }
}