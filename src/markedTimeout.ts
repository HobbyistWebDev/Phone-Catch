
export default function setMarkedTimeout(callback: (id: number) => void, delay: number)
{
    const id = setTimeout(() => {
        callback(id)
    }, delay)
    return id
}