declare module '@aws-sdk/client-s3' {
  export class S3Client {
    constructor(config: any);
    send(command: any): Promise<any>;
  }
  export class PutObjectCommand {
    constructor(input: any);
  }
  export class GetObjectCommand {
    constructor(input: any);
  }
  export class DeleteObjectCommand {
    constructor(input: any);
  }
}

declare module '@azure/storage-blob' {
  export class BlobServiceClient {
    static fromConnectionString(connectionString: string): BlobServiceClient;
    getContainerClient(containerName: string): any;
  }
}

declare module 'pdf-parse' {
  const pdfParse: (buffer: Buffer) => Promise<{ text: string; numpages: number }>;
  export default pdfParse;
}

declare module 'passport-azure-ad-oauth2' {
  import { Strategy } from 'passport';
  export interface AzureAdOAuth2StrategyOptions {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    resource: string;
    tenant: string;
    scope?: string[];
  }
  class AzureAdOAuth2Strategy extends Strategy {
    constructor(options: AzureAdOAuth2StrategyOptions);
  }
  export default AzureAdOAuth2Strategy;
}
