const StatCard = ({ label, value }) => (
  <div className="rounded border border-gray-200 p-4 dark:border-gray-700">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);
export default StatCard;
