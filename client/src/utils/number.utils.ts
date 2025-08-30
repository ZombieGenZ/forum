export const formatNumberFull = (num: number) => {
  if (isNaN(num)) {
    return 'Số không hợp lệ'
  }

  const absNum = Math.abs(num)
  const sign = num < 0 ? '-' : ''

  if (absNum >= 1_000_000_000_000) {
    const formattedNum = (absNum / 1_000_000_000_000).toFixed(1)
    return (
      sign + (formattedNum.endsWith('.0') ? formattedNum.slice(0, -2) : formattedNum) + ' Nghìn tỷ'
    )
  }
  if (absNum >= 1_000_000_000) {
    const formattedNum = (absNum / 1_000_000_000).toFixed(1)
    return sign + (formattedNum.endsWith('.0') ? formattedNum.slice(0, -2) : formattedNum) + ' Tỷ'
  }
  if (absNum >= 1_000_000) {
    const formattedNum = (absNum / 1_000_000).toFixed(1)
    return (
      sign + (formattedNum.endsWith('.0') ? formattedNum.slice(0, -2) : formattedNum) + ' Triệu'
    )
  }
  if (absNum >= 1_000) {
    const formattedNum = (absNum / 1_000).toFixed(1)
    return (
      sign + (formattedNum.endsWith('.0') ? formattedNum.slice(0, -2) : formattedNum) + ' Nghìn'
    )
  }

  return num.toString()
}
