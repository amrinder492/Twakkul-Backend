import dayjs from "dayjs";

export function groupByYearMonth(dates: Date[]): Record<string, number> {
  return dates.reduce((acc, date) => {
    const key = dayjs(date).format("YYYY-MM");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}


export const generateOTP = () => {
  return Math.floor(10000 + Math.random() * 90000).toString();
};
