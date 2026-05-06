import { useState, useEffect } from 'react';

/**
 * Hook trì hoãn giá trị cho đến khi người dùng ngừng thay đổi trong khoảng thời gian delay.
 * Hữu ích cho việc tìm kiếm, lọc dữ liệu để tránh gọi API liên tục khi người dùng đang gõ.
 *
 * @param value - Giá trị cần debounce
 * @param delay - Thời gian trì hoãn tính bằng milliseconds (mặc định 500ms)
 * @returns Giá trị đã được debounce
 */
function useDebounce<T>(value: T, delay: number = 500): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default useDebounce;
