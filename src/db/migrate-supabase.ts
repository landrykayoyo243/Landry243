import { ensurePublicBucket } from "../lib/storage";

async function main() {
  const result = await ensurePublicBucket();
  if (!result.ok) {
    throw new Error(
      `Échec création/vérification du bucket "${result.bucket}" : ${result.error}`
    );
  }
  console.log(
    result.created
      ? `✓ Bucket public "${result.bucket}" créé dans Supabase Storage.`
      : `✓ Bucket public "${result.bucket}" déjà existant dans Supabase Storage.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
