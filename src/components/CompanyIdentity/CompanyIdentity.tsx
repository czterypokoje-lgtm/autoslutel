import { COMPANY } from '@/config/companies';

/**
 * Who the customer deals with — the legal seller identity, from
 * src/config/companies.ts. One operating company (CarKey24); the website's
 * brand/handelsnaam stays "Autosleutel24".
 */
export default function CompanyIdentity() {
  return (
    <p>
      <strong>{COMPANY.name}</strong>, {COMPANY.address}. KvK {COMPANY.kvk}, btw {COMPANY.btw}.
    </p>
  );
}
