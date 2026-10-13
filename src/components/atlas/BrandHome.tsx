'use client';
import HomePage from './HomePage';
import { useAtlasItems } from './AtlasProvider';
export default function BrandHome() {
  const items = useAtlasItems();
  return <HomePage posterItems={items} />;
}
