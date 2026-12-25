#!/usr/bin/env bash
# pet/unhwa-pet.js 를 앱 저장소의 계산·문구 코드에서 다시 묶는다.
#   bash tools/build-pet.sh "<앱 저장소 경로>"     (기본: ../사주 에이전트)
# 앱 저장소는 읽기만 한다. 앱의 node_modules(lunar-javascript 등)가 있어야 한다.
set -euo pipefail
SITE="$(cd "$(dirname "$0")/.." && pwd)"
APP="${1:-$SITE/../사주 에이전트}"
OUT="$SITE/pet/unhwa-pet.js"
command -v cygpath >/dev/null && OUT="$(cygpath -m "$OUT")"
cd "$APP"
npx --yes esbuild@0.28.2 --bundle --minify --format=iife --target=es2018 \
  --global-name=UnhwaPet --loader=ts --sourcefile=pet-entry.ts --outfile="$OUT" <<'TS'
import { computeChart } from './src/core/chart';
import { PET_BREEDS, PET_DEFAULT_BREED } from './src/core/pets';
import { buildPetReading, PET_NOTICE } from './src/content/pets';
import type { BirthInput, PetSpecies } from './src/core/types';

export const notice = PET_NOTICE;
export const defaultBreed = PET_DEFAULT_BREED;
export const breeds = PET_BREEDS.map((b) => ({ id: b.id, species: b.species, name: b.name }));

export function compute(birth: Omit<BirthInput, 'gender' | 'minute'>, pet: { species: PetSpecies; breed: string; age: number | null }) {
  // 성별은 사주 원국(기둥)에 쓰이지 않는다. 이름은 받지 않는다
  const chart = computeChart({ ...birth, minute: null, gender: 'female' });
  return buildPetReading(chart, { ...pet, name: '' });
}
TS
