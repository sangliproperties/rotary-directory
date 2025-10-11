// From javascript_object_storage integration
import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";
import {
  ObjectAclPolicy,
  ObjectPermission,
  canAccessObject,
  setObjectAclPolicy,
} from "./objectAcl";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

export const objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token",
      },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export class ObjectStorageService {
  constructor() {}

  getPublicObjectSearchPaths(): Array<string> {
    const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
    const paths = Array.from(
      new Set(
        pathsStr
          .split(",")
          .map((path) => path.trim())
          .filter((path) => path.length > 0)
      )
    );
    return paths;
  }

  getPrivateObjectDir(): string {
    return process.env.PRIVATE_OBJECT_DIR || "";
  }

  async searchPublicObject(filePath: string): Promise<File | null> {
    const publicSearchPaths = this.getPublicObjectSearchPaths();
    for (const searchPath of publicSearchPaths) {
      const [bucketName, ...prefixParts] = searchPath
        .split("/")
        .filter((part) => part.length > 0);
      const prefix = prefixParts.join("/");
      const fullPath = prefix ? `${prefix}/${filePath}` : filePath;
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(fullPath);
      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }
    return null;
  }

  async getObjectEntityFile(objectPath: string): Promise<File> {
    const privateDir = this.getPrivateObjectDir();
    if (!privateDir) {
      throw new Error("PRIVATE_OBJECT_DIR environment variable not set");
    }

    const pathWithoutLeadingSlash = objectPath.startsWith("/")
      ? objectPath.substring(1)
      : objectPath;

    const [bucketName, ...prefixParts] = privateDir
      .split("/")
      .filter((part) => part.length > 0);
    const prefix = prefixParts.join("/");

    const fullObjectPath = prefix
      ? `${prefix}/${pathWithoutLeadingSlash}`
      : pathWithoutLeadingSlash;

    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(fullObjectPath);

    const [exists] = await file.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }

    return file;
  }

  async getObjectEntityUploadURL(): Promise<string> {
    const privateDir = this.getPrivateObjectDir();
    if (!privateDir) {
      throw new Error("PRIVATE_OBJECT_DIR environment variable not set");
    }

    const [bucketName, ...prefixParts] = privateDir
      .split("/")
      .filter((part) => part.length > 0);
    const prefix = prefixParts.join("/");

    const objectId = randomUUID();
    const objectPath = prefix ? `${prefix}/${objectId}` : objectId;

    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(objectPath);

    const [url] = await file.getSignedUrl({
      version: "v4",
      action: "write",
      expires: Date.now() + 15 * 60 * 1000,
      contentType: "application/octet-stream",
    });

    return url;
  }

  normalizeObjectEntityPath(uploadURL: string): string {
    const url = new URL(uploadURL);
    const pathParts = url.pathname.split("/").filter((part) => part.length > 0);
    const bucketName = pathParts[0];
    const objectPath = pathParts.slice(1).join("/");
    return `/objects/${objectPath}`;
  }

  async trySetObjectEntityAclPolicy(
    uploadURL: string,
    aclPolicy: ObjectAclPolicy
  ): Promise<string> {
    const objectPath = this.normalizeObjectEntityPath(uploadURL);
    const objectFile = await this.getObjectEntityFile(objectPath);
    await setObjectAclPolicy(objectFile, aclPolicy);
    return objectPath;
  }

  async canAccessObjectEntity({
    objectFile,
    userId,
    requestedPermission,
  }: {
    objectFile: File;
    userId?: string;
    requestedPermission: ObjectPermission;
  }): Promise<boolean> {
    return await canAccessObject({
      userId,
      objectFile,
      requestedPermission,
    });
  }

  async downloadObject(file: File, res: Response): Promise<void> {
    const [metadata] = await file.getMetadata();
    const contentType = metadata.contentType || "application/octet-stream";
    res.setHeader("Content-Type", contentType);
    file.createReadStream().pipe(res);
  }
}
