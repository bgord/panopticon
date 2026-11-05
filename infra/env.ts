import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import * as v from "valibot";
import { name } from "+infra/config";

export const EnvironmentSchema = v.object({
  PORT: bg.Port,
  LOGS_LEVEL: v.enum(bg.LogLevelEnum),
  SMTP_HOST: bg.SmtpHost,
  SMTP_PORT: bg.SmtpPort,
  SMTP_USER: bg.SmtpUser,
  SMTP_PASS: bg.SmtpPass,
  EMAIL_FROM: tools.Email,
  TZ: v.literal("UTC"),
  BASIC_AUTH_USERNAME: bg.BasicAuthUsername,
  BASIC_AUTH_PASSWORD: bg.BasicAuthPassword,
  BETTER_AUTH_SECRET: v.pipe(v.string(), v.length(32)),
  BETTER_AUTH_URL: tools.UrlWithoutSlash,
  SIGNUP_ENABLED: tools.FeatureFlagValue,
});

type EnvironmentType = v.InferOutput<typeof EnvironmentSchema>;
export type EnvironmentResultType = bg.EnvironmentResultType<EnvironmentType>;

export const MasterKeyPath = tools.FilePathAbsolute.fromString(`/etc/bgord/${name}/master.key`);
export const SecretsPath = tools.FilePathAbsolute.fromString(`/var/www/${name}/secrets.enc`);
export const BackupLastSuccessPath = tools.FilePathAbsolute.fromString(
  `/var/backups/${name}/last-success.stamp`,
);

export async function createEnvironmentLoader(): Promise<bg.EnvironmentLoaderPort<EnvironmentType>> {
  const type = v.parse(v.enum(bg.NodeEnvironmentEnum), process.env.NODE_ENV);
  const config = { type, EnvironmentSchema };

  const FileInspection = new bg.FileInspectionAdapter();
  const FileReaderText = new bg.FileReaderTextAdapter();
  const FileReaderRaw = new bg.FileReaderRawAdapter();
  const AtomicFileWriter = new bg.AtomicFileWriterAdapter({
    FileCleaner: new bg.FileCleanerAdapter(),
    FileRenamer: new bg.FileRenamerNodeAdapter(),
    FileWriter: new bg.FileWriterAdapter(),
    NonceProvider: new bg.NonceProviderCryptoAdapter(),
  });

  const CryptoKeyProvider = new bg.CryptoKeyProviderFileAdapter(MasterKeyPath, {
    FileInspection,
    FileReaderText,
  });
  const Encryption = new bg.EncryptionAesGcmAdapter({
    CryptoKeyProvider,
    FileInspection,
    FileReaderRaw,
    AtomicFileWriter,
  });

  const EnvironmentLoaderProcessSafe = new bg.EnvironmentLoaderProcessSafeAdapter(process.env, config);

  return {
    [bg.NodeEnvironmentEnum.local]: EnvironmentLoaderProcessSafe,
    [bg.NodeEnvironmentEnum.test]: new bg.EnvironmentLoaderProcessAdapter(process.env, config),
    [bg.NodeEnvironmentEnum.staging]: EnvironmentLoaderProcessSafe,
    [bg.NodeEnvironmentEnum.production]: new bg.EnvironmentLoaderEncryptedAdapter(SecretsPath, config, {
      Encryption,
    }),
  }[type];
}
