const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export class LinkService {
  static generate(capsuleId: string): string {
    return `${FRONTEND_URL}/capsule/${capsuleId}`;
  }

  static parse(link: string): string {
    const url = new URL(link);
    const parts = url.pathname.split('/');
    const id = parts[parts.length - 1];
    if (!id) throw new Error('Invalid shareable link: no capsule ID found');
    return id;
  }
}
