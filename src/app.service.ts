import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { ContactDto } from './dto/contact.dto';

@Injectable()
export class AppService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.configService.get<string>('SENDER_EMAIL'),
        pass: this.configService.get<string>('PASSWORD'),
      },
    });
  }

  async sendContactEmail(contactData: ContactDto): Promise<void> {
    const templatePath = path.join(
      process.cwd(),
      'templates',
      'contact-email.hbs',
    );
    const templateSource = fs.readFileSync(templatePath, 'utf-8');
    const template = Handlebars.compile(templateSource);
    const htmlContent = template(contactData);

    const mailOptions = {
      from: this.configService.get<string>('SENDER_EMAIL'),
      to: this.configService.get<string>('RECIVER_EMAIL'),
      subject: `New Contact Form Submission from ${contactData.name}`,
      html: htmlContent,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
