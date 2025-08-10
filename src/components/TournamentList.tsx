import React from 'react'
import { List, ListItem, Button } from '@mui/material'
import { Link } from 'react-router-dom'

export interface Tournament {
  id: string
  name: string
  state: string
  // ...other tournament fields if needed
}

interface Props {
  tournaments: Tournament[]
}

const TournamentList: React.FC<Props> = ({ tournaments }) => {
  return (
    <List>
      {tournaments.map(tournament => (
        <ListItem key={tournament.id}>
          <Link to={`/tournament/${tournament.id}`}>
            <Button variant='outlined'>{tournament.name}</Button>
          </Link>
        </ListItem>
      ))}
    </List>
  )
}

export default TournamentList
