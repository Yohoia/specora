'use client';
import HomePage from './HomePage';
import { useReferenceItems } from './ReferenceRuntime';
export default function BrandHome() {
  const items = useReferenceItems();
  return <HomePage posterItems={items} />;
}
