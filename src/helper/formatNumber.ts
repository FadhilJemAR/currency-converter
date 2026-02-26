export const formatCurrencyToIndonesian = (number:number)=>{
 const format =  new Intl.NumberFormat('id-ID');
 return format.format(number)
}

export const parseNotSeparatorFormat = (value:string) => {
  return value.replaceAll('.','')
}