import { ChevronDown,  } from "lucide-react";
import { useEffect,  useState, type ChangeEvent} from "react";
import Select from "react-select";
import { formatCurrencyToIndonesian, parseNotSeparatorFormat } from "./helper/formatNumber";

interface IOptions {
  image:string
  label:string
  value:string
}

function App() {
  const [options,setOptions] = useState<[] | IOptions[]>([]);
  const [fromCurrencyInp,setFromCurrencyInp] = useState<string>('0');
  const [toCurrencyInp,setToCurrencyInp] = useState<string>('0');
  const [fromCurrencyName,setFromCurrencyName] = useState<string>('');
  const [toCurrencyName,setToCurrencyName] = useState<string>('');

  const handleInput = (e:ChangeEvent<HTMLInputElement>,type:string):void=>{
       const value = e.target.value;
       const parsedvalue = parseNotSeparatorFormat(value);
       if(parseInt(value) < 0 || !value ){
         type == 'from'?setFromCurrencyInp('0') : setToCurrencyInp('0');
       }else {
         const formated = formatCurrencyToIndonesian(parseInt(parsedvalue))
        if(type == 'from'){
          setFromCurrencyInp(formated.toString());
        }else if(type == 'to'){
          setToCurrencyInp(formated.toString());
        }
       }
   }

   const swapCurrency = async()=>{
      try {
        if(!fromCurrencyName || !toCurrencyName || !toCurrencyInp || !fromCurrencyInp){
          //jika  mata uang belum dipilih masih maka tidak akan mengeksekusi kode apapun atau tidak akan melakukan request
        }else{
          const response = await fetch(`https://v6.exchangerate-api.com/v6/${import.meta.env.VITE_EXCHANGERTE_API_KEY}/latest/${fromCurrencyName}`);
          const data = await response.json();
          const converted = data.conversion_rates[toCurrencyName] * parseInt(parseNotSeparatorFormat(fromCurrencyInp));
          const formated = formatCurrencyToIndonesian(converted);
          setToCurrencyInp(formated.toString())
        }
      } catch (error) {
        console.error(error)
      }
   }

   

   

  useEffect(() => {
    async function getCountryandFlag() {
      try {
        const response = await fetch(
          `https://restcountries.com/v3.1/all?fields=flags,currencies,name`,
        );
        const data = await response.json();
        let options: IOptions[] = [];
        data.map((country: any) => {
          const [currency]: any = Object.entries(country.currencies);
          const flag = country.flags.png;
         
             
          if (currency && currency[0] !== 'KPW') {
            //KPW atau Won korea utara tidak dimasukkan karena API exchangeRate tidak mendukung mata uangnya
             options.push({
              image:flag,
              label:currency[0],
              value:currency[0]
            });
          }
        });
        function compareFn(a:IOptions,b:IOptions){
          return a.value.localeCompare(b.value)
        }
        setOptions(options.sort(compareFn));
      } catch (error) {
        console.error(error);
      }
    }
    
    getCountryandFlag();
  }, []);


  const styles = {
    container:(base:any)=>{
       return {
        ...base,
        width:'35%',
       }
    },
    control: (base: any) => {
      return {
        ...base,
        width: "100%",
        borderRadius: "28px",
        paddingRight:'10px'
      };
    },
    placeholder: (base: any) => {
      return { ...base };
    },
    dropdownIndicator: (base: any) => {
      return {
        ...base,
        padding: 0,
      };
    },
    option: (base: any) => {
      return {
        ...base,
        color: "black",
        backgroundColor: "white",
      };
    },
    indicatorSeparator:()=>{
      return {
        display:'none'
      }
    },
    menuList:(base:any)=>{
        return {
          ...base,
          height:'210px',
          overflowX:'hidden',
          overflowY:'scroll'
        }
    }
  };

  const formatOptionLabel = (item: any) => (
    <div style={{ display: "flex", alignItems: "center" }}>
      <img
        src={item.image}
        alt={item.label}
        style={{
          width: 25,
          marginRight: 10,
          borderRadius: "50%",
          height: 25,
          objectFit: "cover",
        }}
      />
      <span style={{ fontWeight: 500 }}>{item.label}</span>
    </div>
  );

  return (
    <div className="fullpage-container">
      <main className="main-modal-converter">
        <div className="currency-container">
          <section className="from-currency-container currency-box">
            <h2 className="title">Jumlah</h2>
            <div className="input-container">
              <input 
                className="input-currency"
                onChange={(e:ChangeEvent<HTMLInputElement>)=>{handleInput(e,'from')}}
                value={fromCurrencyInp}
                type="text"
                id="from-currency-input"
              ></input>
              <Select
                className="from-currency-region currency-select"
                options={options}
                styles={styles}
                formatOptionLabel={formatOptionLabel}

                onChange={(option)=>{
                  setToCurrencyInp('0');
                  setFromCurrencyName(option.value)
                }}
              />
            </div>
          </section>
          <div className="arrow-convert">
            <ChevronDown />
          </div>
          <section className="to-currency-contianer currency-box">
            <h2 className="title">Dikonversi</h2>
            <div className="input-container">
              <input 
                className="input-currency"
                type="text"
                onChange={(e:ChangeEvent<HTMLInputElement>)=>{handleInput(e,'to')}}
                value={toCurrencyInp}
                readOnly={true}
                id="from-currency-input"
                ></input>
              <Select
                className="to-currency-region currency-select"
                options={options}
                styles={styles}
                formatOptionLabel={formatOptionLabel}
                onChange={(option)=>{
                  setToCurrencyInp('0');
                  setToCurrencyName(option.value)
                }}
              />
            </div> 
          </section>
        </div>
        <span className="currncy-value-time"></span>
        <button className="convert-button" onClick={swapCurrency}>
            Tukar
        </button>
      </main>
    </div>
  );
}

export default App;
