import React, { useEffect, useState } from "react"
import { languages } from "../languages"
import { getFarewellText, getRandomText } from "../utils"
import clsx from "clsx"
import ReactConfetti from "react-confetti"
import { normalizeModuleId } from "vite/module-runner"


export default function AssemblyEndgame() {
    //guess word section
    const [currentWord, setCurrentWord] = useState(getRandomText())
    const [guessedLetters, setGuessedLetters] = useState([])

    //win or lose game logic
    const wrongGuessCount = guessedLetters.filter(letter => !currentWord.includes(letter)).length
    const isGameLost = wrongGuessCount >= (languages.length-1)
    const isGameWon = currentWord.split("").every(letter => guessedLetters.includes(letter))
    const isGameOver = isGameLost || isGameWon
    const isLastGuessCorrect = currentWord.includes(guessedLetters[guessedLetters.length-1]) 

    function startNewGame() {
        setCurrentWord(getRandomText())
        setGuessedLetters([])
    }
         
    const letterElements = currentWord.split("").map((letter,index) => {
        const letterClassName = clsx({
            'missed-letter': isGameLost && !guessedLetters.includes(letter)
        })
        return (
            <span
                key = {index}
                className={letterClassName}
            >{guessedLetters.includes(letter) || isGameLost ? letter.toUpperCase() : ""}</span>
        )
    })

    //game status section 
    function renderGameStatus() {
        if (isGameWon) {
            return (
                <> 
                    <h2>You win!</h2>
                    <p>Well done! 🎉</p>
                    <ReactConfetti />
                </>
            )
        }
        
        if (isGameLost) { 
            return (
                <>
                    <h2>Game over!</h2>
                    <p>You lose! Better start learning Assembly 😭</p>
                </>
            )
        } 

        if (!isLastGuessCorrect && wrongGuessCount > 0) {
            return (
                <p className="farewell-message">
                    {getFarewellText(languages[wrongGuessCount-1].name)}
                </p>
            )          
        }
        
        return null
    }

    const gameStatusClass = clsx("game-status", {
        won: isGameWon,
        lost: isGameLost,
        farewell: guessedLetters.length > 0 && !isLastGuessCorrect
    })
 
    //language section
    const languageElements = languages.map((language,index) => {
        const styles = {
            backgroundColor: language.backgroundColor,
            colour: language.colour
        }
        const className = clsx("chip", index < wrongGuessCount && "lost")

        return ( 
            <span
                className = {className}
                style = {styles}
                key = {index}
            >{language.name}</span>
        )
    })

    //keyboard section
    const keyboardElements = "qwertyuiopasdfghjklzxcvbnm".split("").map((letter,index) => {
        const className = clsx ({
            correct: guessedLetters.includes(letter) && currentWord.includes(letter), 
            wrong: guessedLetters.includes(letter) && !currentWord.includes(letter)
        })

        return (
            <button
                className={className}
                key={index}
                disabled = {isGameOver}
                aria-disabled = {guessedLetters.includes(letter)}
                aria-label={'letter $(letter)'}
                onClick = {() => addGuessedLetter(letter)}
                onKeyDown={() => addGuessedLetter(letter)}
            >{letter.toUpperCase()}</button>
        )
    })

    function addGuessedLetter(letter) {
        setGuessedLetters(prevLetters => prevLetters.includes(letter) ? prevLetters : [...prevLetters,letter])
    }

    useEffect (() => {
        function handleKeyDown(event) {
            const key = event.key.toLowerCase()
            //check if the pressed key is an alphgabet letter
            const isLetter = /^[a-z]$/.test(key)

            isLetter && !isGameOver ? addGuessedLetter(key) : null
        }
        
        //attach the event listener when the component mounts
        window.addEventListener("keydown", handleKeyDown)
        
        //cleanup: remove the event listener when the component unmounts or before the effect runs again to preven duplicate listeners
        return () => {
            window.removeEventListener("keydown", handleKeyDown)
        }

    },[isGameOver])

    return (
        <main>
            <header>
                <h1>Assembly: Endgame</h1>
                <p>Guess the word in under 8 attempts to keep the programming world safe from Assembly!</p>
            </header>

            <section 
                area-live = "polite" 
                className={gameStatusClass}
                role="status">
                    {renderGameStatus()}
            </section>

            <section className="language-chips">
                {languageElements}
            </section>

            <section className="word">
                {letterElements}
            </section>
            
            {/*a11y only*/}
            <section className="sr-only" aria-live="polite" role="status">
                <p>Current word: {currentWord.split("").map(letter => guessedLetters.includes(letter) ? letter : "blank").join(" ")}</p>
            </section>

            <section className="keyboard">
                {keyboardElements}
            </section>

            {isGameOver && 
                <button 
                    className="new-game"
                    onClick={startNewGame}>New Game</button>}
        </main>
    )
}