import {useState, memo, useMemo, useCallback} from "react";
import './App.css'

export function App() {
    return (
        <>
            <h1>React re-render task</h1>
            <h2>Re-render reasons</h2>
            <ModifiedState/>
            <ParentRerender/>
            <ModifiedHook/>
            <h2>Antipatterns</h2>
            <ComponentsInRender/>
            <BadListKeys/>
            <h2>Patterns</h2>
            <MovingStateDown/>
            <ChildrenAsProps/>
            <ComponentsAsProps/>
            <h2>memo, useMemo, useCallback</h2>
            <CounterMemo/>
            <CounterUseMemo/>
            <CounterUseCallbackExample/>
        </>
    );
}

/*--------------------------------------------------------*/
/*1. Модификация состояния*/
/* Изменение состояния компонента (через setCount) вызывает его повторный рендер.*/
const ModifiedState = () => {
    const [count, setCount] = useState(0);

    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Modified State Example</h3>
            <div>Count: {count}</div>
            <button onClick={() => setCount(count + 1)}>+1</button>
        </div>
    );
}

/*2. Ререндеринг предка*/
/* Любое изменение состояния в родительском компоненте вызывает его ререндер,
   а вместе с ним — и всех его детей (если они не мемоизированы).*/
const ParentRerender = () => {
    const [count, setCount] = useState(0);
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Parent Rerender Example</h3>
            <div>Count: {count}</div>
            <button onClick={() => setCount(count + 1)}>Re-render parent</button>
            <Child/>
        </div>
    );
}

const Child = () => {
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            Child
        </div>
    );
};

/*3. Модификация хука*/
/* Изменение состояния в кастомном хуке вызывает ререндер компонента, использующего этот хук*/
const useCounter = () => {
    const [count, setCount] = useState(0);
    return {count, increment: () => setCount(count + 1)};
}

const ModifiedHook = () => {
    const {count, increment} = useCounter();
    // console.log("Render");
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Modified Hook Example</h3>
            <p>Счётчик из хука: {count}</p>
            <button onClick={increment}>+1</button>
        </div>
    );
}

/*--------------------------------------------------------*/
/* АНТИПАТТЕРНЫ */
/* 1. Создание компонентов внутри render */
/*Будет сбрасываться состояние childcounter, т.к. лежит внутри рендера*/
const ComponentsInRender = () => {
    const [countParent, setCountParent] = useState(0);

    const ChildCounter = () => {
        const [count, setCount] = useState(0);

        return (
            <div>
                <p>Счётчик: {count}</p>
                <button onClick={() => setCount(count + 1)}>+1Child</button>
            </div>
        );
    }

    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Components in Render</h3>
            <p>{countParent}</p>
            <button onClick={() => setCountParent(countParent + 1)}>+1Parent</button>
            <ChildCounter/>

        </div>
    );
}

/* 2. Неправильные ключи в списках*/
/* Из-за рандомных ключей каждый раз будет пересоздание элементов списка*/
const BadListKeys = () => {
    const items = ["яблоко", "банан", "груша"];
    const [count, setCount] = useState(0);

    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Bad List Keys Example</h3>
            <ul>
                {items.map((item) => (
                    <ListItem key={Math.random() * 10} name={item}/>
                ))}
            </ul>
            <button onClick={() => setCount(count + 1)}>+1</button>
        </div>
    );
}

const ListItem = ({name}: { name: string }) => {
    const [count, setCount] = useState(0);

    return (
        <li>
            {name} — {count}
            <button onClick={() => setCount(count + 1)}>+1</button>
        </li>
    );
}

/*--------------------------------------------------------*/
/*ПАТТЕРНЫ КОМПОЗИЦИИ*/
/* 1.Moving state down*/
/* Состояние находится в ChildCounterMoving, поэтому при клике ререндерится только этот компонент.
  ReallySlowComponent не перерендеривается*/
const ReallySlowComponent = () => {
    // console.log("Рендер ReallySlowComponent");
    return <div> Very slow content</div>;
};

const ChildCounterMoving = () => {
    const [count, setCount] = useState(0);
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <p>Счётчик: {count}</p>
            <button onClick={() => setCount(count + 1)}>+1</button>
        </div>
    )
}

const MovingStateDown = () => {
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Moving State Down Example</h3>
            <ChildCounterMoving/>
            <ReallySlowComponent/>
        </div>
    );
};

/* 2. Children as props*/
/*  ReallySlowComponent передается в ChildCounterProps через children.
При клике на +1 ререндерится ChildCounterProps без ReallySlowComponent, т.к. он передан как неизменяемый пропс*/
const ChildCounterProps = ({children}) => {
    const [count, setCount] = useState(0);
    // console.log("Рендер Counter");

    return (
        <div>
            <p>Счётчик: {count}</p>
            <button onClick={() => setCount(count + 1)}>+1</button>
            {children}
        </div>
    );
};

const ChildrenAsProps = () => {
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Children As Props Example</h3>
            <ChildCounterProps>
                <ReallySlowComponent/>
            </ChildCounterProps>
        </div>

    );
};

/* 3. Components as props*/
/*  Аналогично предыдущему способу, но пропсы именованы*/
const ComponentsCounterProps = ({content1, content2}) => {
    const [count, setCount] = useState(0);
    // console.log("Рендер Counter");

    return (
        <div>
            {content1}
            <p>Счётчик: {count}</p>
            <button onClick={() => setCount(count + 1)}>+1</button>
            {content2}
        </div>
    );
};

const ComponentsAsProps = () => {
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Components As Props Example</h3>
            <ComponentsCounterProps content1={<ReallySlowComponent/>} content2={<ReallySlowComponent/>}/>
        </div>
    );
};

/*--------------------------------------------------------*/
/*React.memo, useMemo, useCallback*/
/*1. React.memo*/
/*  Child обернут в memo, поэтому при ререндере CounterMemo он не перерендеривается, если его пропсы не меняются */

const ChildMemo = memo(Child);

const CounterMemo = () => {
    const [count, setCount] = useState(0);
    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Counter Memo Example</h3>
            <div>Count: {count}</div>
            <button onClick={() => setCount(count + 1)}>Re-render parent</button>
            <ChildMemo/>
        </div>
    );
}

/*2. useMemo*/
/*
  useMemo используется для кэширования результата дорогой операции с count,
  чтобы она выполнялась только при изменении count.
  calculateExpensiveValueOther вызывается без кэширования, поэтому каждый ререндер считает other заново.
*/
const CounterUseMemo = () => {
    const [count, setCount] = useState(0);
    const [other, setOther] = useState(0);

    const expensiveValueCount = useMemo(() => {
        console.log("count operation...");
        return count * 2;
    }, [count]);

    const calculateExpensiveValueOther = () => {
        console.log("other operation...");
        return other * 2;
    }

    const expensiveValueOther = calculateExpensiveValueOther()

    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Counter useMemo Example</h3>
            <div>Count: {count}</div>
            <div>Other: {other}</div>
            <div>Expensive count * 2: {expensiveValueCount}</div>
            <div>Expensive other * 2: {expensiveValueOther}</div>
            <button onClick={() => setCount(count + 1)}>+1 Count</button>
            <button onClick={() => setOther(other + 1)}>+1 Other</button>
        </div>
    );
};

/*3. useCallback*/
/*
useCallback возвращает мемоизированную функцию logWithUseCallback, которая пересоздаётся только при изменении count.
logWithoutUseCallback создаётся заново на каждом ререндере.
*/

const CounterUseCallbackExample = () => {
    const [count, setCount] = useState(0);
    const [other, setOther] = useState(0);


    const logWithUseCallback = useCallback(() => {
        console.log(`do with useCallback: count = ${count} other = ${other}`);
    }, [count])

    const logWithoutUseCallback = () => {
        console.log(`do without useCallback: count = ${count} other = ${other}`);
    }

    return (
        <div style={{border: "1px solid #ccc", padding: 8}}>
            <h3>Counter UseCallback Example</h3>
            <p>Count: {count}</p>
            <p>Other: {other}</p>
            <button onClick={() => setCount(count + 1)}>+1 Count</button>
            <button onClick={() => setOther(other + 1)}>+1 Other</button>
            <div style={{marginTop: "15px"}}>
                <button onClick={logWithUseCallback}>log with useCallback (update on count)</button>
                <button onClick={logWithoutUseCallback}>log without useCallback</button>
            </div>
        </div>
    );
};